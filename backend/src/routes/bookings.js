import { Router } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { badRequest, conflict, forbidden, notFound, AppError } from '../utils/errors.js';
import { validate } from '../middleware/validate.js';
import { authRequired } from '../middleware/auth.js';
import { fetchFlightById } from '../services/flights.js';
import { roundMoney } from '../services/budget.js';

const idParams = z.object({ id: z.coerce.number().int().positive() });
const createSchema = z.object({
  flightId: z.coerce.number().int().positive(),
  passengerName: z.string().trim().min(1, 'Passenger name is required').max(120),
  seats: z.coerce.number().int().min(1, 'At least 1 seat is required').max(4, 'Up to 4 seats per demo booking'),
}).strict();
const paySchema = z.object({
  method: z.enum(['card', 'bkash', 'paypal', 'bank_transfer']),
  simulateFailure: z.boolean().optional().default(false),
}).strict();

const METHODS = ['card', 'bkash', 'paypal', 'bank_transfer'];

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
    return {
      id: row.id,
      bookingRef: row.booking_ref,
      userId: row.user_id,
      passengerName: row.passenger_name,
      seats: row.seats,
      totalAmount: Number(row.total_amount),
      currency: row.currency,
      status: row.status,
      createdAt: row.created_at,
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

  router.get('/', auth, (req, res, next) => {
    try {
      const rows = db.prepare('SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC, id DESC').all(req.user.id);
      res.json({ data: rows.map(bookingResponse) });
    } catch (err) { next(err); }
  });

  router.post('/', auth, validate({ body: createSchema }), (req, res, next) => {
    try {
      const { flightId, passengerName, seats } = req.body;
      const flight = fetchFlightById(db, flightId);
      if (!flight) throw notFound('Flight not found', 'FLIGHT_NOT_FOUND');
      const totalAmount = roundMoney(flight.baseFare * seats);
      const bookingRef = uniqueRef('booking_ref', 'bookings', 'FM');
      const info = db.prepare(
        `INSERT INTO bookings (booking_ref, user_id, flight_id, passenger_name, seats, total_amount, currency, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'pending_payment', ?)`
      ).run(bookingRef, req.user.id, flightId, passengerName, seats, totalAmount, flight.currency, new Date().toISOString());
      const booking = getBookingRow(info.lastInsertRowid);
      res.status(201).json({ booking: bookingResponse(booking) });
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
        db.prepare("UPDATE bookings SET status = 'confirmed' WHERE id = ?").run(booking.id);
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

  router.post('/:id/cancel', auth, validate({ params: idParams }), (req, res, next) => {
    try {
      const booking = requireOwnedBooking(req.params.id, req.user.id);
      if (booking.status === 'cancelled') throw conflict('Booking is already cancelled', 'BOOKING_ALREADY_CANCELLED');
      const cancel = db.transaction(() => {
        if (booking.status === 'confirmed') {
          const paid = db.prepare("SELECT id FROM payments WHERE booking_id = ? AND status = 'paid' ORDER BY id DESC LIMIT 1").get(booking.id);
          if (paid) db.prepare("UPDATE payments SET status = 'refunded' WHERE id = ?").run(paid.id);
        }
        db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(booking.id);
      });
      cancel();
      res.json({ booking: bookingResponse(getBookingRow(booking.id)) });
    } catch (err) { next(err); }
  });

  return router;
}
