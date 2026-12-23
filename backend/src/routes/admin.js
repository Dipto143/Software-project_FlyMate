import { Router } from 'express';
import { z } from 'zod';
import { badRequest, conflict, notFound } from '../utils/errors.js';
import { validate } from '../middleware/validate.js';
import { authRequired, requireRole } from '../middleware/auth.js';
import { FLIGHT_SELECT, mapFlight, mapUser, fetchFlightById } from '../services/flights.js';
import { roundMoney } from '../services/budget.js';

const emptyToUndefined = (v) => (v === '' || v === undefined || v === null ? undefined : v);
const dateTimeString = z.string().min(1, 'Date-time is required').refine((v) => !Number.isNaN(Date.parse(v)), 'Invalid date-time value');
const CURRENCY = z.string().trim().length(3).transform((v) => v.toUpperCase());
const CABINS = ['Economy', 'Premium Economy', 'Business', 'First'];

const flightCore = {
  airlineId: z.coerce.number().int().positive(),
  originAirportId: z.coerce.number().int().positive(),
  destinationAirportId: z.coerce.number().int().positive(),
  flightNumber: z.string().trim().min(2, 'Flight number is required').max(12),
  departureAt: dateTimeString,
  arrivalAt: dateTimeString,
  cabinClass: z.enum(CABINS),
  baseFare: z.coerce.number().min(0, 'Base fare must be non-negative'),
  currency: CURRENCY,
  transitAirportId: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().nullable().optional()),
  layoverMinutes: z.preprocess(emptyToUndefined, z.coerce.number().int().min(30, 'Layover must be at least 30 minutes').max(1440, 'Layover cannot exceed 24 hours').nullable().optional()),
};
const flightCreateSchema = z.object(flightCore).strict();
const flightUpdateSchema = z.object(flightCore).partial().strict();

const airlineFields = {
  code: z.string().trim().regex(/^[A-Za-z0-9]{2,3}$/, 'Airline code must contain 2–3 letters or digits').transform((v) => v.toUpperCase()),
  name: z.string().trim().min(1, 'Name is required').max(100),
};
const airlineCreateSchema = z.object(airlineFields).strict();
const airlineUpdateSchema = z.object(airlineFields).partial().strict();

const airportFields = {
  iataCode: z.string().trim().regex(/^[A-Za-z]{3}$/, 'IATA code must contain 3 letters').transform((v) => v.toUpperCase()),
  name: z.string().trim().min(1, 'Name is required').max(150),
  city: z.string().trim().min(1, 'City is required').max(100),
  country: z.string().trim().min(1, 'Country is required').max(100),
  timezone: z.string().trim().min(1, 'Timezone is required').max(64),
};
const airportCreateSchema = z.object(airportFields).strict();
const airportUpdateSchema = z.object(airportFields).partial().strict();

const idParams = z.object({ id: z.coerce.number().int().positive() });
const listQuery = z.object({
  search: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  role: z.preprocess(emptyToUndefined, z.enum(['traveler', 'admin']).optional()),
  status: z.preprocess(emptyToUndefined, z.enum(['active', 'blocked']).optional()),
  page: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().default(1)),
  limit: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().max(100).default(20)),
});
const adminFlightQuery = z.object({
  search: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  airlineId: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().optional()),
  cabinClass: z.preprocess(emptyToUndefined, z.enum(CABINS).optional()),
  page: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().default(1)),
  limit: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().max(100).default(20)),
});
const statusSchema = z.object({ status: z.enum(['active', 'blocked']) }).strict();

export function adminRouter(db) {
  const router = Router();
  router.use(authRequired(db), requireRole('admin'));

  // ---------------- Flights ----------------
  const validateFlightData = (data) => {
    const airline = db.prepare('SELECT id FROM airlines WHERE id = ?').get(data.airlineId);
    if (!airline) throw badRequest('Airline not found', [{ field: 'airlineId', message: 'Referenced airline does not exist' }]);
    const origin = db.prepare('SELECT id FROM airports WHERE id = ?').get(data.originAirportId);
    if (!origin) throw badRequest('Origin airport not found', [{ field: 'originAirportId', message: 'Referenced airport does not exist' }]);
    const destination = db.prepare('SELECT id FROM airports WHERE id = ?').get(data.destinationAirportId);
    if (!destination) throw badRequest('Destination airport not found', [{ field: 'destinationAirportId', message: 'Referenced airport does not exist' }]);
    if (data.originAirportId === data.destinationAirportId) {
      throw badRequest('Origin and destination airports must differ', [{ field: 'destinationAirportId', message: 'Destination must differ from origin' }]);
    }
    const transitId = data.transitAirportId ?? null;
    let layover = null;
    if (transitId != null) {
      if (transitId === data.originAirportId || transitId === data.destinationAirportId) {
        throw badRequest('Transit airport must differ from origin and destination', [{ field: 'transitAirportId', message: 'Choose a different transit airport' }]);
      }
      const transit = db.prepare('SELECT id FROM airports WHERE id = ?').get(transitId);
      if (!transit) throw badRequest('Transit airport not found', [{ field: 'transitAirportId', message: 'Referenced transit airport does not exist' }]);
      if (data.layoverMinutes == null) throw badRequest('Layover minutes are required when a transit airport is selected', [{ field: 'layoverMinutes', message: 'Provide the layover duration' }]);
      layover = data.layoverMinutes;
    }
    const dep = new Date(data.departureAt);
    const arr = new Date(data.arrivalAt);
    if (arr.getTime() <= dep.getTime()) {
      throw badRequest('Arrival time must be later than departure time', [{ field: 'arrivalAt', message: 'Arrival must be later than departure' }]);
    }
    return { ...data, transitAirportId: transitId, layoverMinutes: layover, departureAt: dep.toISOString(), arrivalAt: arr.toISOString(), baseFare: roundMoney(data.baseFare) };
  };

  router.get('/flights', validate({ query: adminFlightQuery }), (req, res, next) => {
    try {
      const q = req.validatedQuery;
      const where = [];
      const params = [];
      if (q.search) {
        const like = `%${q.search}%`;
        where.push('(f.flight_number LIKE ? OR al.name LIKE ? OR al.code LIKE ? OR o.iata_code LIKE ? OR d.iata_code LIKE ? OR o.city LIKE ? OR d.city LIKE ?)');
        params.push(like, like, like, like, like, like, like);
      }
      if (q.airlineId) { where.push('f.airline_id = ?'); params.push(q.airlineId); }
      if (q.cabinClass) { where.push('f.cabin_class = ?'); params.push(q.cabinClass); }
      const whereSql = where.length ? ` WHERE ${where.join(' AND ')}` : '';
      const total = db.prepare(
        `SELECT COUNT(*) AS total FROM flights f JOIN airlines al ON al.id = f.airline_id
         JOIN airports o ON o.id = f.origin_airport_id JOIN airports d ON d.id = f.destination_airport_id${whereSql}`
      ).get(...params).total;
      const rows = db.prepare(`${FLIGHT_SELECT}${whereSql} ORDER BY f.departure_at DESC, f.id DESC LIMIT ? OFFSET ?`)
        .all(...params, q.limit, (q.page - 1) * q.limit);
      res.json({ data: rows.map(mapFlight), pagination: { page: q.page, limit: q.limit, total, totalPages: Math.ceil(total / q.limit) } });
    } catch (err) { next(err); }
  });

  router.post('/flights', validate({ body: flightCreateSchema }), (req, res, next) => {
    try {
      const data = validateFlightData(req.body);
      try {
        const info = db.prepare(
          `INSERT INTO flights (airline_id, origin_airport_id, destination_airport_id, transit_airport_id, layover_minutes, flight_number, departure_at, arrival_at, cabin_class, base_fare, currency)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(data.airlineId, data.originAirportId, data.destinationAirportId, data.transitAirportId, data.layoverMinutes, data.flightNumber, data.departureAt, data.arrivalAt, data.cabinClass, data.baseFare, data.currency);
        res.status(201).json({ flight: fetchFlightById(db, info.lastInsertRowid) });
      } catch (err) {
        if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') throw conflict('A flight with this airline, flight number and departure time already exists', 'FLIGHT_DUPLICATE');
        throw err;
      }
    } catch (err) { next(err); }
  });

  router.put('/flights/:id', validate({ params: idParams, body: flightUpdateSchema }), (req, res, next) => {
    try {
      const existing = db.prepare('SELECT * FROM flights WHERE id = ?').get(req.params.id);
      if (!existing) throw notFound('Flight not found', 'FLIGHT_NOT_FOUND');
      const merged = {
        airlineId: req.body.airlineId ?? existing.airline_id,
        originAirportId: req.body.originAirportId ?? existing.origin_airport_id,
        destinationAirportId: req.body.destinationAirportId ?? existing.destination_airport_id,
        transitAirportId: req.body.transitAirportId !== undefined ? req.body.transitAirportId : (existing.transit_airport_id ?? null),
        layoverMinutes: req.body.layoverMinutes !== undefined ? req.body.layoverMinutes : (existing.layover_minutes ?? null),
        flightNumber: req.body.flightNumber ?? existing.flight_number,
        departureAt: req.body.departureAt ?? existing.departure_at,
        arrivalAt: req.body.arrivalAt ?? existing.arrival_at,
        cabinClass: req.body.cabinClass ?? existing.cabin_class,
        baseFare: req.body.baseFare ?? Number(existing.base_fare),
        currency: req.body.currency ?? existing.currency,
      };
      const data = validateFlightData(merged);
      try {
        db.prepare(
          `UPDATE flights SET airline_id = ?, origin_airport_id = ?, destination_airport_id = ?, transit_airport_id = ?, layover_minutes = ?, flight_number = ?, departure_at = ?, arrival_at = ?, cabin_class = ?, base_fare = ?, currency = ?
           WHERE id = ?`
        ).run(data.airlineId, data.originAirportId, data.destinationAirportId, data.transitAirportId, data.layoverMinutes, data.flightNumber, data.departureAt, data.arrivalAt, data.cabinClass, data.baseFare, data.currency, existing.id);
        res.json({ flight: fetchFlightById(db, existing.id) });
      } catch (err) {
        if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') throw conflict('A flight with this airline, flight number and departure time already exists', 'FLIGHT_DUPLICATE');
        throw err;
      }
    } catch (err) { next(err); }
  });

  router.delete('/flights/:id', validate({ params: idParams }), (req, res, next) => {
    try {
      const existing = db.prepare('SELECT id FROM flights WHERE id = ?').get(req.params.id);
      if (!existing) throw notFound('Flight not found', 'FLIGHT_NOT_FOUND');
      const referenced = db.prepare('SELECT 1 FROM saved_flights WHERE flight_id = ? LIMIT 1').get(existing.id);
      const booked = db.prepare('SELECT 1 FROM bookings WHERE flight_id = ? LIMIT 1').get(existing.id);
      if (referenced || booked) throw conflict('Flight is referenced by saved flights or bookings and cannot be deleted', 'FLIGHT_REFERENCED');
      db.prepare('DELETE FROM flights WHERE id = ?').run(existing.id);
      res.status(204).end();
    } catch (err) { next(err); }
  });

  // ---------------- Airlines ----------------
  router.post('/airlines', validate({ body: airlineCreateSchema }), (req, res, next) => {
    try {
      try {
        const info = db.prepare('INSERT INTO airlines (code, name) VALUES (?, ?)').run(req.body.code, req.body.name);
        const airline = db.prepare('SELECT id, code, name FROM airlines WHERE id = ?').get(info.lastInsertRowid);
        res.status(201).json({ airline });
      } catch (err) {
        if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') throw conflict('An airline with this code already exists', 'AIRLINE_DUPLICATE');
        throw err;
      }
    } catch (err) { next(err); }
  });

  router.put('/airlines/:id', validate({ params: idParams, body: airlineUpdateSchema }), (req, res, next) => {
    try {
      const existing = db.prepare('SELECT * FROM airlines WHERE id = ?').get(req.params.id);
      if (!existing) throw notFound('Airline not found', 'AIRLINE_NOT_FOUND');
      const code = req.body.code ?? existing.code;
      const name = req.body.name ?? existing.name;
      try {
        db.prepare('UPDATE airlines SET code = ?, name = ? WHERE id = ?').run(code, name, existing.id);
        res.json({ airline: db.prepare('SELECT id, code, name FROM airlines WHERE id = ?').get(existing.id) });
      } catch (err) {
        if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') throw conflict('An airline with this code already exists', 'AIRLINE_DUPLICATE');
        throw err;
      }
    } catch (err) { next(err); }
  });

  router.delete('/airlines/:id', validate({ params: idParams }), (req, res, next) => {
    try {
      const existing = db.prepare('SELECT id FROM airlines WHERE id = ?').get(req.params.id);
      if (!existing) throw notFound('Airline not found', 'AIRLINE_NOT_FOUND');
      const referenced = db.prepare('SELECT 1 FROM flights WHERE airline_id = ? LIMIT 1').get(existing.id);
      if (referenced) throw conflict('Airline is referenced by flights and cannot be deleted', 'AIRLINE_REFERENCED');
      db.prepare('DELETE FROM airlines WHERE id = ?').run(existing.id);
      res.status(204).end();
    } catch (err) { next(err); }
  });

  // ---------------- Airports ----------------
  router.post('/airports', validate({ body: airportCreateSchema }), (req, res, next) => {
    try {
      try {
        const info = db.prepare('INSERT INTO airports (iata_code, name, city, country, timezone) VALUES (?, ?, ?, ?, ?)')
          .run(req.body.iataCode, req.body.name, req.body.city, req.body.country, req.body.timezone);
        const airport = db.prepare('SELECT id, iata_code AS iataCode, name, city, country, timezone FROM airports WHERE id = ?').get(info.lastInsertRowid);
        res.status(201).json({ airport });
      } catch (err) {
        if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') throw conflict('An airport with this IATA code already exists', 'AIRPORT_DUPLICATE');
        throw err;
      }
    } catch (err) { next(err); }
  });

  router.put('/airports/:id', validate({ params: idParams, body: airportUpdateSchema }), (req, res, next) => {
    try {
      const existing = db.prepare('SELECT * FROM airports WHERE id = ?').get(req.params.id);
      if (!existing) throw notFound('Airport not found', 'AIRPORT_NOT_FOUND');
      const merged = {
        iataCode: req.body.iataCode ?? existing.iata_code,
        name: req.body.name ?? existing.name,
        city: req.body.city ?? existing.city,
        country: req.body.country ?? existing.country,
        timezone: req.body.timezone ?? existing.timezone,
      };
      try {
        db.prepare('UPDATE airports SET iata_code = ?, name = ?, city = ?, country = ?, timezone = ? WHERE id = ?')
          .run(merged.iataCode, merged.name, merged.city, merged.country, merged.timezone, existing.id);
        res.json({ airport: db.prepare('SELECT id, iata_code AS iataCode, name, city, country, timezone FROM airports WHERE id = ?').get(existing.id) });
      } catch (err) {
        if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') throw conflict('An airport with this IATA code already exists', 'AIRPORT_DUPLICATE');
        throw err;
      }
    } catch (err) { next(err); }
  });

  router.delete('/airports/:id', validate({ params: idParams }), (req, res, next) => {
    try {
      const existing = db.prepare('SELECT id FROM airports WHERE id = ?').get(req.params.id);
      if (!existing) throw notFound('Airport not found', 'AIRPORT_NOT_FOUND');
      const referenced = db.prepare('SELECT 1 FROM flights WHERE origin_airport_id = ? OR destination_airport_id = ? OR transit_airport_id = ? LIMIT 1').get(existing.id, existing.id, existing.id);
      if (referenced) throw conflict('Airport is referenced by flights and cannot be deleted', 'AIRPORT_REFERENCED');
      db.prepare('DELETE FROM airports WHERE id = ?').run(existing.id);
      res.status(204).end();
    } catch (err) { next(err); }
  });

  // ---------------- Users ----------------
  router.get('/users', validate({ query: listQuery }), (req, res, next) => {
    try {
      const q = req.validatedQuery;
      const where = [];
      const params = [];
      if (q.search) {
        const like = `%${q.search}%`;
        where.push('(name LIKE ? OR email LIKE ?)');
        params.push(like, like);
      }
      if (q.role) { where.push('role = ?'); params.push(q.role); }
      if (q.status) { where.push('status = ?'); params.push(q.status); }
      const whereSql = where.length ? ` WHERE ${where.join(' AND ')}` : '';
      const total = db.prepare(`SELECT COUNT(*) AS total FROM users${whereSql}`).get(...params).total;
      const rows = db.prepare(
        `SELECT id, name, email, role, status, created_at FROM users${whereSql} ORDER BY id ASC LIMIT ? OFFSET ?`
      ).all(...params, q.limit, (q.page - 1) * q.limit);
      res.json({ data: rows.map(mapUser), pagination: { page: q.page, limit: q.limit, total, totalPages: Math.ceil(total / q.limit) } });
    } catch (err) { next(err); }
  });

  router.patch('/users/:id/status', validate({ params: idParams, body: statusSchema }), (req, res, next) => {
    try {
      const user = db.prepare('SELECT id, status FROM users WHERE id = ?').get(req.params.id);
      if (!user) throw notFound('User not found', 'USER_NOT_FOUND');
      if (user.id === req.user.id && req.body.status === 'blocked') {
        throw badRequest('You cannot block your own account', [{ field: 'status', message: 'Cannot block your own account' }], 'CANNOT_BLOCK_SELF');
      }
      db.prepare('UPDATE users SET status = ? WHERE id = ?').run(req.body.status, user.id);
      res.json({ id: user.id, status: req.body.status });
    } catch (err) { next(err); }
  });

  // ---------------- Statistics ----------------
  router.get('/stats', (req, res, next) => {
    try {
      const u = db.prepare(
        `SELECT COUNT(*) AS total,
                COALESCE(SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END), 0) AS active,
                COALESCE(SUM(CASE WHEN status = 'blocked' THEN 1 ELSE 0 END), 0) AS blocked,
                COALESCE(SUM(CASE WHEN role = 'traveler' THEN 1 ELSE 0 END), 0) AS travelers,
                COALESCE(SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END), 0) AS admins
         FROM users`
      ).get();
      const count = (table) => db.prepare(`SELECT COUNT(*) AS total FROM ${table}`).get().total;
      res.json({
        users: { total: u.total, active: u.active, blocked: u.blocked, travelers: u.travelers, admins: u.admins },
        flights: count('flights'),
        airlines: count('airlines'),
        airports: count('airports'),
        trips: count('trips'),
        savedFlights: count('saved_flights'),
      });
    } catch (err) { next(err); }
  });

  return router;
}
