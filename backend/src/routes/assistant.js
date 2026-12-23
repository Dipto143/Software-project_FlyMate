import { Router } from 'express';
import { z } from 'zod';
import { notFound, badRequest, AppError } from '../utils/errors.js';
import { isValidDate } from '../utils/validation.js';
import { validate } from '../middleware/validate.js';
import { authRequired } from '../middleware/auth.js';
import { resolveAirport, buildGuideForAirport, buildTransitGuide } from '../services/travelGuide.js';
import { buildTravelPlan } from '../services/travelPlanner.js';

const emptyToUndefined = (v) => (v === '' || v === undefined || v === null ? undefined : v);
const code3 = z.string().trim().length(3, 'Use a 3-letter IATA code').transform((v) => v.toUpperCase());

const guideQuery = z.object({
  destination: z.string().trim().min(2, 'Destination is required').max(80),
  transit: z.preprocess(emptyToUndefined, code3.optional()),
  layover: z.preprocess(emptyToUndefined, z.coerce.number().int().min(30).max(1440).optional()),
});

const planSchema = z.object({
  origin: z.preprocess(emptyToUndefined, code3.optional()).default('DAC'),
  destination: z.preprocess(emptyToUndefined, z.string().trim().max(80).optional()),
  date: z.string().refine(isValidDate, 'Date must be a valid YYYY-MM-DD value'),
  days: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1, 'Trip must be at least 1 day').max(14, 'Trip can be up to 14 days').optional()).default(5),
  budget: z.coerce.number().min(50, 'Budget must be at least $50').max(100000, 'Budget is too large'),
  travelers: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(4).optional()).default(1),
  interests: z.array(z.enum(['Culture', 'Food', 'Nature', 'Shopping', 'Nightlife', 'Family'])).max(6).optional().default([]),
  flightId: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().optional()),
}).strict();

export function assistantRouter(db) {
  const router = Router();
  const auth = authRequired(db);

  // Destination stay & explore guide — optionally with a transit/layover guide.
  router.get('/travel-guide', auth, validate({ query: guideQuery }), (req, res, next) => {
    try {
      const { destination, transit, layover } = req.validatedQuery;
      const airport = resolveAirport(db, destination);
      if (!airport) throw notFound('Destination not found', 'DESTINATION_NOT_FOUND');
      const guide = buildGuideForAirport(db, airport);
      let transitGuide = null;
      if (transit) {
        const transitAirport = resolveAirport(db, transit);
        if (!transitAirport) throw notFound('Transit airport not found', 'TRANSIT_NOT_FOUND');
        if (transitAirport.id === airport.id) {
          throw badRequest('Transit airport must differ from the destination', [{ field: 'transit', message: 'Choose a transit airport different from the destination' }], 'INVALID_TRANSIT');
        }
        transitGuide = buildTransitGuide(db, transitAirport, layover);
      }
      res.json({ guide, transit: transitGuide });
    } catch (err) { next(err); }
  });

  // AI Travel Assistant — builds a budget/time/date/interest-aware trip plan with flights, stays, areas and layover advice.
  router.post('/assistant/plan', auth, validate({ body: planSchema }), (req, res, next) => {
    try {
      const origin = resolveAirport(db, req.body.origin);
      if (!origin) throw badRequest('Origin airport not found', [{ field: 'origin', message: 'Choose a valid origin airport' }], 'ORIGIN_NOT_FOUND');
      const plan = buildTravelPlan(db, req.body);
      res.json({ plan });
    } catch (err) {
      if (err instanceof AppError) return next(err);
      if (err.status && err.code) return next(new AppError(err.status, err.code, err.message, err.details));
      next(err);
    }
  });

  return router;
}
