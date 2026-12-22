import { Router } from 'express';
import { z } from 'zod';
import { badRequest, notFound } from '../utils/errors.js';
import { isValidDate } from '../utils/validation.js';
import { validate } from '../middleware/validate.js';
import { authRequired } from '../middleware/auth.js';
import { FLIGHT_SELECT, mapFlight, fetchFlightById, fetchFlightsByIds } from '../services/flights.js';
import { isComparableCurrencies } from '../services/budget.js';

const emptyToUndefined = (v) => (v === '' || v === undefined || v === null ? undefined : v);

const searchSchema = z.object({
  origin: z.preprocess(emptyToUndefined, z.string().trim().length(3).optional()),
  destination: z.preprocess(emptyToUndefined, z.string().trim().length(3).optional()),
  date: z.preprocess(emptyToUndefined, z.string().optional()),
  airline: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  cabinClass: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  minPrice: z.preprocess(emptyToUndefined, z.coerce.number().min(0).optional()),
  maxPrice: z.preprocess(emptyToUndefined, z.coerce.number().min(0).optional()),
  page: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().default(1)),
  limit: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().max(100).default(20)),
  sort: z.preprocess(emptyToUndefined, z.enum(['departure_asc', 'departure_desc', 'price_asc', 'price_desc']).optional()),
});

const idSchema = z.object({ id: z.coerce.number().int().positive() });
const compareSchema = z.object({ ids: z.string().min(1, 'ids query parameter is required') });
const calendarSchema = z.object({
  origin: z.string().trim().length(3).transform((v) => v.toUpperCase()),
  destination: z.string().trim().length(3).transform((v) => v.toUpperCase()),
  from: z.string().refine(isValidDate, 'from must use YYYY-MM-DD format'),
  days: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(14).default(7)),
});

const SORT_SQL = {
  departure_asc: 'f.departure_at ASC, f.base_fare ASC',
  departure_desc: 'f.departure_at DESC, f.base_fare ASC',
  price_asc: 'f.base_fare ASC, f.departure_at ASC',
  price_desc: 'f.base_fare DESC, f.departure_at ASC',
};

export function flightsRouter(db) {
  const router = Router();
  const auth = authRequired(db);

  router.get('/', auth, validate({ query: searchSchema }), (req, res, next) => {
    try {
      const q = req.validatedQuery;
      if (q.date && !isValidDate(q.date)) throw badRequest('date must use YYYY-MM-DD format', [{ field: 'date', message: 'Invalid date' }]);
      if (q.origin && q.destination && q.origin.toUpperCase() === q.destination.toUpperCase()) {
        return res.json({ data: [], pagination: { page: q.page, limit: q.limit, total: 0, totalPages: 0 } });
      }
      const where = [];
      const params = [];
      if (q.origin) { where.push('o.iata_code = ?'); params.push(q.origin.toUpperCase()); }
      if (q.destination) { where.push('d.iata_code = ?'); params.push(q.destination.toUpperCase()); }
      if (q.date) { where.push('substr(f.departure_at, 1, 10) = ?'); params.push(q.date); }
      if (q.airline) {
        if (/^\d+$/.test(q.airline)) { where.push('al.id = ?'); params.push(Number(q.airline)); }
        else { where.push('al.code = ?'); params.push(q.airline.toUpperCase()); }
      }
      if (q.cabinClass) { where.push('f.cabin_class = ?'); params.push(q.cabinClass); }
      if (q.minPrice !== undefined) { where.push('f.base_fare >= ?'); params.push(q.minPrice); }
      if (q.maxPrice !== undefined) { where.push('f.base_fare <= ?'); params.push(q.maxPrice); }
      const whereSql = where.length ? ` WHERE ${where.join(' AND ')}` : '';
      const countSql = `SELECT COUNT(*) AS total FROM flights f JOIN airlines al ON al.id = f.airline_id JOIN airports o ON o.id = f.origin_airport_id JOIN airports d ON d.id = f.destination_airport_id${whereSql}`;
      const total = db.prepare(countSql).get(...params).total;
      const order = SORT_SQL[q.sort || 'departure_asc'];
      const offset = (q.page - 1) * q.limit;
      const rows = db.prepare(`${FLIGHT_SELECT}${whereSql} ORDER BY ${order} LIMIT ? OFFSET ?`).all(...params, q.limit, offset);
      res.json({
        data: rows.map(mapFlight),
        pagination: { page: q.page, limit: q.limit, total, totalPages: Math.ceil(total / q.limit) },
      });
    } catch (err) { next(err); }
  });

  // Public Trip.com-inspired deal strip on the landing page (demo data only)
  router.get('/deals', (req, res, next) => {
    try {
      const rows = db.prepare(`
        SELECT o.id AS origin_id, o.iata_code AS origin_iata, o.name AS origin_name, o.city AS origin_city, o.country AS origin_country,
               d.id AS destination_id, d.iata_code AS destination_iata, d.name AS destination_name, d.city AS destination_city, d.country AS destination_country,
               MIN(f.base_fare) AS lowest_fare, MIN(substr(f.departure_at, 1, 10)) AS sample_date, f.currency, COUNT(*) AS flight_count
        FROM flights f
        JOIN airports o ON o.id = f.origin_airport_id
        JOIN airports d ON d.id = f.destination_airport_id
        GROUP BY f.origin_airport_id, f.destination_airport_id, f.currency
        ORDER BY flight_count DESC, lowest_fare ASC
        LIMIT 6
      `).all();
      const data = rows.map((r) => ({
        origin: { id: r.origin_id, iataCode: r.origin_iata, name: r.origin_name, city: r.origin_city, country: r.origin_country },
        destination: { id: r.destination_id, iataCode: r.destination_iata, name: r.destination_name, city: r.destination_city, country: r.destination_country },
        lowestFare: Number(r.lowest_fare),
        currency: r.currency,
        sampleDate: r.sample_date,
        flightCount: r.flight_count,
      }));
      res.json({ data, demoNotice: 'Popular demo routes and sample fares — not live Trip.com inventory.' });
    } catch (err) { next(err); }
  });

  router.get('/price-calendar', auth, validate({ query: calendarSchema }), (req, res, next) => {
    try {
      const { origin, destination, from, days } = req.validatedQuery;
      if (origin === destination) {
        throw badRequest('Origin and destination must differ', [{ field: 'destination', message: 'Must differ from origin' }]);
      }
      const start = new Date(`${from}T00:00:00.000Z`);
      const end = new Date(start.getTime() + (days - 1) * 86400000).toISOString().slice(0, 10);
      const rows = db.prepare(`
        SELECT substr(f.departure_at, 1, 10) AS date, MIN(f.base_fare) AS lowest_fare, f.currency
        FROM flights f
        JOIN airports o ON o.id = f.origin_airport_id
        JOIN airports d ON d.id = f.destination_airport_id
        WHERE o.iata_code = ? AND d.iata_code = ?
          AND substr(f.departure_at, 1, 10) BETWEEN ? AND ?
        GROUP BY substr(f.departure_at, 1, 10)
      `).all(origin, destination, from, end);
      const byDate = new Map(rows.map((r) => [r.date, r]));
      const data = Array.from({ length: days }, (_, i) => {
        const date = new Date(start.getTime() + i * 86400000).toISOString().slice(0, 10);
        const row = byDate.get(date);
        return { date, available: Boolean(row), lowestFare: row ? Number(row.lowest_fare) : null, currency: row ? row.currency : null };
      });
      res.json({ origin, destination, from, days, data });
    } catch (err) { next(err); }
  });

  router.get('/compare', auth, validate({ query: compareSchema }), (req, res, next) => {
    try {
      const ids = [...new Set(String(req.validatedQuery.ids).split(',').map((s) => Number(s.trim())))];
      if (ids.length < 2 || ids.length > 4 || ids.some((n) => !Number.isInteger(n) || n <= 0)) {
        throw badRequest('Select between 2 and 4 valid flight ids to compare', [{ field: 'ids', message: 'Provide 2–4 comma-separated positive ids' }]);
      }
      const flights = fetchFlightsByIds(db, ids);
      const missing = ids.filter((id, i) => !flights[i]);
      if (missing.length) throw notFound(`Flight not found: ${missing.join(', ')}`, 'FLIGHT_NOT_FOUND');
      const currencyInfo = isComparableCurrencies(flights.map((f) => f.currency));
      res.json({ flights, ...currencyInfo });
    } catch (err) { next(err); }
  });

  router.get('/:id', auth, validate({ params: idSchema }), (req, res, next) => {
    try {
      const flight = fetchFlightById(db, req.params.id);
      if (!flight) throw notFound('Flight not found', 'FLIGHT_NOT_FOUND');
      res.json({ flight });
    } catch (err) { next(err); }
  });

  return router;
}
