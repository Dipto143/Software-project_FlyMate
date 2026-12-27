import { Router } from 'express';
import { z } from 'zod';
import { notFound, conflict } from '../utils/errors.js';
import { validate } from '../middleware/validate.js';
import { authRequired } from '../middleware/auth.js';
import { fetchFlightById } from '../services/flights.js';

const createSchema = z.object({ flightId: z.coerce.number().int().positive() }).strict();
const flightIdSchema = z.object({ flightId: z.coerce.number().int().positive() });

export function savedFlightsRouter(db) {
  const router = Router();
  const auth = authRequired(db);

  router.get('/', auth, (req, res) => {
    const rows = db.prepare('SELECT flight_id, saved_at FROM saved_flights WHERE user_id = ? ORDER BY saved_at DESC').all(req.user.id);
    const data = rows.map((row) => {
      const flight = fetchFlightById(db, row.flight_id);
      return { ...flight, savedAt: row.saved_at };
    }).filter((item) => item.id);
    res.json({ data });
  });

  router.post('/', auth, validate({ body: createSchema }), (req, res, next) => {
    try {
      const { flightId } = req.body;
      const flight = fetchFlightById(db, flightId);
      if (!flight) throw notFound('Flight not found', 'FLIGHT_NOT_FOUND');
      const existing = db.prepare('SELECT 1 FROM saved_flights WHERE user_id = ? AND flight_id = ?').get(req.user.id, flightId);
      if (existing) throw conflict('Flight is already saved', 'SAVED_ALREADY_EXISTS');
      const savedAt = new Date().toISOString();
      db.prepare('INSERT INTO saved_flights (user_id, flight_id, saved_at) VALUES (?, ?, ?)').run(req.user.id, flightId, savedAt);
      res.status(201).json({ savedFlight: { flightId, savedAt } });
    } catch (err) { next(err); }
  });

  router.delete('/:flightId', auth, validate({ params: flightIdSchema }), (req, res, next) => {
    try {
      const info = db.prepare('DELETE FROM saved_flights WHERE user_id = ? AND flight_id = ?').run(req.user.id, req.params.flightId);
      if (info.changes === 0) throw notFound('Saved flight not found', 'SAVED_FLIGHT_NOT_FOUND');
      res.status(204).end();
    } catch (err) { next(err); }
  });

  return router;
}
