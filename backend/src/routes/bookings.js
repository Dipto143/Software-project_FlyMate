import { Router } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { badRequest, conflict, forbidden, notFound, AppError } from '../utils/errors.js';
import { isValidDate } from '../utils/validation.js';
import { validate } from '../middleware/validate.js';
import { authRequired } from '../middleware/auth.js';
import { FLIGHT_SELECT, mapFlight, fetchFlightById } from '../services/flights.js';
import { roundMoney } from '../services/budget.js';
import {
  calculateRefund, calculateChange, getChangeFee, MAX_BOOKING_CHANGES,
} from '../services/bookingPolicy.js';

const idParams = z.object({ id: z.coerce.number().int().positive() });
const createSchema = z.object({
  flightId: z.coerce.number().int().positive(),
  passengerName: z.string().trim().min(1, 'Passenger name is required').max(120),
  passportNumber: z.string().trim().regex(/^[A-Za-z0-9]{5,20}$/, 'Passport number must be 5–20 letters or digits').transform((v) => v.toUpperCase()),
  passportExpiry: z.string().refine(isValidDate, 'Passport expiry must be a valid YYYY-MM-DD date'),
  nationality: z.string().trim().min(2, 'Nationality is required').max(60),
  seats: z.coerce.number().int().min(1, 'At least 1 seat is required').max(4, 'Up to 4 seats per demo booking'),
}).strict();
const paySchema = z.object({
  method: z.enum(['card', 'bkash', 'paypal', 'bank_transfer']),
  simulateFailure: z.boolean().optional().default(false),
}).strict();
const changeSchema = z.object({ newFlightId: z.coerce.number().int().positive() }).strict();

function randomRef(prefix) {
  return `${prefix}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

function mapPayment(row) {
  if (!row) return null;
  return {
    id: row.id,
    paymentRef: row.payment_ref,
    bookingId: row.booking_id,
    amount: Number(row.amount),
    currency: row.currency,
    method: row.method,
    status: row.status,
    transactionRef: row.transaction_ref,
    paidAt: row.paid_at,
    createdAt: row.created_at,
  };
}

export function bookingsRouter(db) {
  const router = Router();
  const auth = authRequired(db);

  const getBookingRow = (id) => db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);

  const requireOwnedBooking = (id, userId) => {
    const booking = getBookingRow(id);
    if (!booking) throw notFound('Booking not found', 'BOOKING_NOT_FOUND');
    if (booking.user_id !== userId) throw forbidden('You do not own this booking');
    return booking;
  };

  const bookingResponse = (row) => {
    const flight = fetchFlightById(db, row.flight_id);
    const payments = db.prepare('SELECT * FROM payments WHERE booking_id = ? ORDER BY id DESC').all(row.id).map(mapPayment);
    const refundEstimate = row.status === 'confirmed' && flight
      ? calculateRefund(row.total_amount, flight.cabinClass)
      : null;
    return {
      id: row.id,
      bookingRef: row.booking_ref,
      userId: row.user_id,
      passengerName: row.passenger_name,
      passportNumber: row.passport_number,
      passportExpiry: row.passport_expiry,
      nationality: row.nationality,
      seats: row.seats,
      totalAmount: Number(row.total_amount),
      currency: row.currency,
      status: row.status,
      refundAmount: row.refund_amount == null ? null : Number(row.refund_amount),
      refundFee: row.refund_fee == null ? null : Number(row.refund_fee),
      refundRef: row.refund_ref || null,
      changeCount: row.change_count || 0,
      changeFeeTotal: Number(row.change_fee_total || 0),
      refundEstimate,
      createdAt: row.created_at,
      updatedAt: row.updated_at || row.created_at,
      flight,
      payment: payments[0] || null,
      payments,
      demoNotice: 'Demo booking and mock payment only — no real charge or ticket is issued.',
    };
  };

  const uniqueRef = (column, table, prefix) => {
    for (let i = 0; i < 8; i += 1) {
      const ref = randomRef(prefix);
      const exists = db.prepare(`SELECT 1 FROM ${table} WHERE ${column} = ?`).get(ref);
      if (!exists) return ref;
    }
    throw new Error('Could not generate unique reference');
  };

  // Refund/cancel a confirmed booking according to the demo cabin-based policy.
  const refundConfirmedBooking = (booking, cabinClass) => {
    const calc = calculateRefund(booking.total_amount, cabinClass);
    const refundRef = uniqueRef('refund_ref', 'bookings', 'RFD');
    const now = new Date().toISOString();
    db.transaction(() => {
      const paid = db.prepare("SELECT id FROM payments WHERE booking_id = ? AND status = 'paid' ORDER BY id DESC LIMIT 1").get(booking.id);
      if (paid) db.prepare("UPDATE payments SET status = 'refunded' WHERE id = ?").run(paid.id);
      db.prepare(
        `UPDATE bookings
         SET status = 'cancelled', refund_amount = ?, refund_fee = ?, refund_ref = ?, updated_at = ?
         WHERE id = ?`
      ).run(calc.refundAmount, calc.fee, refundRef, now, booking.id);
    })();
    return calc;
  };

  router.get('/', auth, (req, res, next) => {
    try {
      const rows = db.prepare('SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC, id DESC').all(req.user.id);
      res.json({ data: rows.map(bookingResponse) });
    } catch (err) { next(err); }
  });

  router.post('/', auth, validate({ body: createSchema }), (req, res, next) => {
    try {
      const { flightId, passengerName, passportNumber, passportExpiry, nationality, seats } = req.body;
      const flight = fetchFlightById(db, flightId);
      if (!flight) throw notFound('Flight not found', 'FLIGHT_NOT_FOUND');
      if (passportExpiry < flight.departureAt.slice(0, 10)) {
        throw badRequest('Passport expiry must be on or after the flight departure date', [{ field: 'passportExpiry', message: 'Passport must remain valid through the departure date' }], 'PASSPORT_EXPIRED');
      }
      const totalAmount = roundMoney(flight.baseFare * seats);
      const bookingRef = uniqueRef('booking_ref', 'bookings', 'FM');
      const now = new Date().toISOString();
      const info = db.prepare(
        `INSERT INTO bookings (booking_ref, user_id, flight_id, passenger_name, passport_number, passport_expiry, nationality, seats, total_amount, currency, status, updated_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_payment', ?, ?)`
      ).run(bookingRef, req.user.id, flightId, passengerName, passportNumber, passportExpiry, nationality, seats, totalAmount, flight.currency, now, now);
      const booking = getBookingRow(info.lastInsertRowid);
      res.status(201).json({ booking: bookingResponse(booking) });
    } catch (err) { next(err); }
  });

  router.get('/:id/change-options', auth, validate({ params: idParams }), (req, res, next) => {
    try {
      const booking = requireOwnedBooking(req.params.id, req.user.id);
      if (booking.status !== 'confirmed') {
        throw conflict('Only confirmed demo bookings can be changed', 'CHANGE_NOT_ALLOWED');
      }
      const currentFlight = fetchFlightById(db, booking.flight_id);
      if (!currentFlight) throw notFound('Flight not found', 'FLIGHT_NOT_FOUND');
      const changesUsed = booking.change_count || 0;
      const remainingChanges = Math.max(0, MAX_BOOKING_CHANGES - changesUsed);
      let options = [];
      if (remainingChanges > 0) {
        const rows = db.prepare(
          `${FLIGHT_SELECT}
           WHERE f.origin_airport_id = ? AND f.destination_airport_id = ? AND f.currency = ? AND f.id <> ?
           ORDER BY f.departure_at ASC LIMIT 12`
        ).all(currentFlight.origin.id, currentFlight.destination.id, booking.currency, booking.flight_id);
        options = rows.map((row) => {
          const flight = mapFlight(row);
          const calc = calculateChange(flight.baseFare, booking.seats, currentFlight.cabinClass);
          return { flight, ...calc, currency: booking.currency };
        });
      }
      res.json({
        booking: bookingResponse(booking),
        policy: {
          maxChanges: MAX_BOOKING_CHANGES,
          changesUsed,
          remainingChanges,
          changeFeeForCabin: getChangeFee(currentFlight.cabinClass),
          feeByCabin: { First: 0, Business: 20, 'Premium Economy': 35, Economy: 50 },
          rules: 'Same route and currency only. Change fee is added to the new fare total. Demo changes are simulated — no real charge or ticket is issued.',
        },
        options,
      });
    } catch (err) { next(err); }
  });

  router.post('/:id/change', auth, validate({ params: idParams, body: changeSchema }), (req, res, next) => {
    try {
      const booking = requireOwnedBooking(req.params.id, req.user.id);
      if (booking.status !== 'confirmed') {
        throw conflict('Only confirmed demo bookings can be changed', 'CHANGE_NOT_ALLOWED');
      }
      if ((booking.change_count || 0) >= MAX_BOOKING_CHANGES) {
        throw conflict(`This demo booking has reached the maximum of ${MAX_BOOKING_CHANGES} flight changes`, 'CHANGE_LIMIT_REACHED');
      }
      const newFlight = fetchFlightById(db, req.body.newFlightId);
      if (!newFlight) throw notFound('New flight not found', 'FLIGHT_NOT_FOUND');
      const currentFlight = fetchFlightById(db, booking.flight_id);
      if (req.body.newFlightId === booking.flight_id) {
        throw badRequest('New flight must differ from the current flight', [{ field: 'newFlightId', message: 'Choose a different flight' }], 'SAME_FLIGHT');
      }
      if (newFlight.origin.id !== currentFlight.origin.id || newFlight.destination.id !== currentFlight.destination.id) {
        throw badRequest('Flight changes must keep the same origin and destination', [{ field: 'newFlightId', message: 'Route must match the current booking' }], 'INVALID_CHANGE_ROUTE');
      }
      if (newFlight.currency !== booking.currency) {
        throw badRequest('Flight changes must use the same currency as the booking', [{ field: 'newFlightId', message: 'Currency must match the booking currency' }], 'INVALID_CHANGE_CURRENCY');
      }
      const calc = calculateChange(newFlight.baseFare, booking.seats, currentFlight.cabinClass);
      const now = new Date().toISOString();
      const newFeeTotal = roundMoney(Number(booking.change_fee_total || 0) + calc.changeFee);
      const newCount = (booking.change_count || 0) + 1;
      db.prepare(
        `UPDATE bookings
         SET flight_id = ?, total_amount = ?, change_count = ?, change_fee_total = ?, updated_at = ?
         WHERE id = ?`
      ).run(newFlight.id, calc.newTotal, newCount, newFeeTotal, now, booking.id);
      const updated = getBookingRow(booking.id);
      res.json({
        booking: bookingResponse(updated),
        change: {
          fromFlightId: currentFlight.id,
          toFlightId: newFlight.id,
          newBase: calc.newBase,
          changeFee: calc.changeFee,
          newTotal: calc.newTotal,
          remainingChanges: Math.max(0, MAX_BOOKING_CHANGES - newCount),
        },
      });
    } catch (err) { next(err); }
  });

  router.get('/:id', auth, validate({ params: idParams }), (req, res, next) => {
    try {
      const booking = requireOwnedBooking(req.params.id, req.user.id);
      res.json({ booking: bookingResponse(booking) });
    } catch (err) { next(err); }
  });

  router.post('/:id/pay', auth, validate({ params: idParams, body: paySchema }), (req, res, next) => {
    try {
      const booking = requireOwnedBooking(req.params.id, req.user.id);
      if (booking.status === 'confirmed') throw conflict('Booking is already paid and confirmed', 'BOOKING_ALREADY_PAID');
      if (booking.status === 'cancelled') throw conflict('Booking is cancelled and cannot be paid', 'BOOKING_CANCELLED');

      const { method, simulateFailure } = req.body;
      const paymentRef = uniqueRef('payment_ref', 'payments', 'PAY');
      const txRef = simulateFailure ? randomRef('FAILED-MOCK') : randomRef('MOCK');
      const now = new Date().toISOString();
      const pay = db.transaction(() => {
        if (simulateFailure) {
          db.prepare(
            `INSERT INTO payments (payment_ref, booking_id, amount, currency, method, status, transaction_ref, paid_at, created_at)
             VALUES (?, ?, ?, ?, ?, 'failed', ?, NULL, ?)`
          ).run(paymentRef, booking.id, Number(booking.total_amount), booking.currency, method, txRef, now);
          return { failed: true };
        }
        db.prepare(
          `INSERT INTO payments (payment_ref, booking_id, amount, currency, method, status, transaction_ref, paid_at, created_at)
           VALUES (?, ?, ?, ?, ?, 'paid', ?, ?, ?)`
        ).run(paymentRef, booking.id, Number(booking.total_amount), booking.currency, method, txRef, now, now);
        db.prepare("UPDATE bookings SET status = 'confirmed', updated_at = ? WHERE id = ?").run(now, booking.id);
        return { failed: false };
      });
      const result = pay();
      if (result.failed) {
        return next(new AppError(402, 'PAYMENT_FAILED', 'Mock payment failed (simulated). No amount was charged; you can retry.'));
      }
      const updated = getBookingRow(booking.id);
      const response = bookingResponse(updated);
      res.json({ booking: response, payment: response.payment });
    } catch (err) { next(err); }
  });

  router.post('/:id/refund', auth, validate({ params: idParams }), (req, res, next) => {
    try {
      const booking = requireOwnedBooking(req.params.id, req.user.id);
      if (booking.status === 'pending_payment') {
        throw conflict('Only confirmed demo bookings can be refunded. Cancel a pending booking instead.', 'REFUND_NOT_ALLOWED');
      }
      if (booking.status === 'cancelled') throw conflict('Booking is already cancelled or refunded', 'BOOKING_ALREADY_CANCELLED');
      const flight = fetchFlightById(db, booking.flight_id);
      const calc = refundConfirmedBooking(booking, flight?.cabinClass || 'Economy');
      res.json({ booking: bookingResponse(getBookingRow(booking.id)), refund: { ...calc, refundRef: getBookingRow(booking.id).refund_ref } });
    } catch (err) { next(err); }
  });

  router.post('/:id/cancel', auth, validate({ params: idParams }), (req, res, next) => {
    try {
      const booking = requireOwnedBooking(req.params.id, req.user.id);
      if (booking.status === 'cancelled') throw conflict('Booking is already cancelled', 'BOOKING_ALREADY_CANCELLED');
      if (booking.status === 'confirmed') {
        const flight = fetchFlightById(db, booking.flight_id);
        refundConfirmedBooking(booking, flight?.cabinClass || 'Economy');
      } else {
        db.prepare("UPDATE bookings SET status = 'cancelled', updated_at = ? WHERE id = ?").run(new Date().toISOString(), booking.id);
      }
      res.json({ booking: bookingResponse(getBookingRow(booking.id)) });
    } catch (err) { next(err); }
  });

  return router;
}
