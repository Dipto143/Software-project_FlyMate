import { Router } from 'express';
import { z } from 'zod';
import { badRequest, conflict, forbidden, notFound } from '../utils/errors.js';
import { isValidDate, TIME_RE } from '../utils/validation.js';
import { validate } from '../middleware/validate.js';
import { authRequired } from '../middleware/auth.js';
import { mapTrip, mapActivity, mapExpense } from '../services/flights.js';
import { calculateBudgetSummary, roundMoney } from '../services/budget.js';

const dateString = z.string().refine(isValidDate, 'Date must be a valid YYYY-MM-DD value');
const emptyToUndefined = (v) => (v === '' || v === undefined ? undefined : v);

const tripFields = {
  title: z.string().trim().min(1, 'Title is required').max(120),
  destination: z.string().trim().min(1, 'Destination is required').max(150),
  startDate: dateString,
  endDate: dateString,
  plannedBudget: z.coerce.number().min(0, 'Planned budget must be non-negative'),
  currency: z.string().trim().length(3, 'Currency must be a 3-letter code').transform((v) => v.toUpperCase()),
};
const tripCreateSchema = z.object({
  ...tripFields,
  plannedBudget: tripFields.plannedBudget.optional(),
  currency: tripFields.currency.optional(),
}).strict();
const tripUpdateSchema = z.object(tripFields).partial().strict();

const activitySchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  activityDate: dateString,
  startTime: z.preprocess(emptyToUndefined, z.string().regex(TIME_RE, 'Time must use HH:MM').nullable().optional()),
  location: z.preprocess(emptyToUndefined, z.string().trim().max(150).nullable().optional()),
  notes: z.preprocess(emptyToUndefined, z.string().trim().max(2000).nullable().optional()),
}).strict();
const activityUpdateSchema = activitySchema.partial().strict();

const expenseFields = {
  category: z.string().trim().min(1, 'Category is required').max(40),
  description: z.string().trim().min(1, 'Description is required').max(160),
  amount: z.coerce.number().min(0, 'Amount must be non-negative'),
  expenseDate: dateString,
};
const expenseCreateSchema = z.object(expenseFields).strict();
const expenseUpdateSchema = z.object(expenseFields).partial().strict();

const idParams = z.object({ id: z.coerce.number().int().positive() });
const tripIdParams = z.object({ tripId: z.coerce.number().int().positive() });
const listQuerySchema = z.object({
  page: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().default(1)),
  limit: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().max(100).default(20)),
});

export function tripsRouter(db) {
  const router = Router();
  const auth = authRequired(db);

  const requireOwnedTrip = (tripId, userId) => {
    const trip = db.prepare('SELECT * FROM trips WHERE id = ?').get(tripId);
    if (!trip) throw notFound('Trip not found', 'TRIP_NOT_FOUND');
    if (trip.user_id !== userId) throw forbidden('You do not own this trip');
    return trip;
  };

  const getBudget = (trip) => {
    const row = db.prepare('SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE trip_id = ?').get(trip.id);
    const summary = calculateBudgetSummary(trip.planned_budget, row.total);
    return { currency: trip.currency, ...summary };
  };

  const tripResponse = (trip) => {
    const budget = getBudget(trip);
    return {
      ...mapTrip(trip),
      totalExpenses: budget.totalExpenses,
      remaining: budget.remaining,
    };
  };

  // ---------------- Trips ----------------
  router.get('/trips', auth, validate({ query: listQuerySchema }), (req, res, next) => {
    try {
      const { page, limit } = req.validatedQuery;
      const total = db.prepare('SELECT COUNT(*) AS total FROM trips WHERE user_id = ?').get(req.user.id).total;
      const rows = db.prepare('SELECT * FROM trips WHERE user_id = ? ORDER BY start_date ASC, id ASC LIMIT ? OFFSET ?')
        .all(req.user.id, limit, (page - 1) * limit);
      res.json({ data: rows.map(tripResponse), pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
    } catch (err) { next(err); }
  });

  router.post('/trips', auth, validate({ body: tripCreateSchema }), (req, res, next) => {
    try {
      const { title, destination, startDate, endDate } = req.body;
      const plannedBudget = roundMoney(req.body.plannedBudget ?? 0);
      const currency = req.body.currency || 'USD';
      if (endDate < startDate) throw badRequest('End date must not precede start date', [{ field: 'endDate', message: 'endDate must not precede startDate' }]);
      const info = db.prepare(
        `INSERT INTO trips (user_id, title, destination, start_date, end_date, planned_budget, currency)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).run(req.user.id, title, destination, startDate, endDate, plannedBudget, currency);
      const trip = db.prepare('SELECT * FROM trips WHERE id = ?').get(info.lastInsertRowid);
      res.status(201).json({ trip: tripResponse(trip) });
    } catch (err) { next(err); }
  });

  router.get('/trips/:id', auth, validate({ params: idParams }), (req, res, next) => {
    try {
      const trip = requireOwnedTrip(req.params.id, req.user.id);
      const budget = getBudget(trip);
      res.json({
        trip: { ...mapTrip(trip), budgetSummary: budget },
        budgetSummary: budget,
      });
    } catch (err) { next(err); }
  });

  router.put('/trips/:id', auth, validate({ params: idParams, body: tripUpdateSchema }), (req, res, next) => {
    try {
      const existing = requireOwnedTrip(req.params.id, req.user.id);
      const merged = {
        title: req.body.title ?? existing.title,
        destination: req.body.destination ?? existing.destination,
        startDate: req.body.startDate ?? existing.start_date,
        endDate: req.body.endDate ?? existing.end_date,
        plannedBudget: req.body.plannedBudget ?? Number(existing.planned_budget),
        currency: req.body.currency ?? existing.currency,
      };
      if (merged.endDate < merged.startDate) {
        throw badRequest('End date must not precede start date', [{ field: 'endDate', message: 'endDate must not precede startDate' }]);
      }
      const conflictActivity = db.prepare(
        'SELECT COUNT(*) AS count FROM trip_activities WHERE trip_id = ? AND (activity_date < ? OR activity_date > ?)'
      ).get(existing.id, merged.startDate, merged.endDate).count;
      const conflictExpense = db.prepare(
        'SELECT COUNT(*) AS count FROM expenses WHERE trip_id = ? AND (expense_date < ? OR expense_date > ?)'
      ).get(existing.id, merged.startDate, merged.endDate).count;
      if (conflictActivity || conflictExpense) {
        throw conflict('New trip date range conflicts with existing activities or expenses', 'DATE_CONFLICT');
      }
      db.prepare(
        'UPDATE trips SET title = ?, destination = ?, start_date = ?, end_date = ?, planned_budget = ?, currency = ? WHERE id = ?'
      ).run(merged.title, merged.destination, merged.startDate, merged.endDate, roundMoney(merged.plannedBudget), merged.currency, existing.id);
      const updated = db.prepare('SELECT * FROM trips WHERE id = ?').get(existing.id);
      res.json({ trip: tripResponse(updated) });
    } catch (err) { next(err); }
  });

  router.delete('/trips/:id', auth, validate({ params: idParams }), (req, res, next) => {
    try {
      const trip = requireOwnedTrip(req.params.id, req.user.id);
      const deleteTrip = db.transaction((id) => {
        db.prepare('DELETE FROM trips WHERE id = ?').run(id);
      });
      deleteTrip(trip.id);
      res.status(204).end();
    } catch (err) { next(err); }
  });

  router.get('/trips/:tripId/budget', auth, validate({ params: tripIdParams }), (req, res, next) => {
    try {
      const trip = requireOwnedTrip(req.params.tripId, req.user.id);
      res.json(getBudget(trip));
    } catch (err) { next(err); }
  });

  // ---------------- Activities ----------------
  router.get('/trips/:tripId/activities', auth, validate({ params: tripIdParams }), (req, res, next) => {
    try {
      const trip = requireOwnedTrip(req.params.tripId, req.user.id);
      const rows = db.prepare('SELECT * FROM trip_activities WHERE trip_id = ? ORDER BY activity_date ASC, start_time ASC, id ASC').all(trip.id);
      res.json({ data: rows.map(mapActivity) });
    } catch (err) { next(err); }
  });

  router.post('/trips/:tripId/activities', auth, validate({ params: tripIdParams, body: activitySchema }), (req, res, next) => {
    try {
      const trip = requireOwnedTrip(req.params.tripId, req.user.id);
      const { title, activityDate, startTime = null, location = null, notes = null } = req.body;
      if (activityDate < trip.start_date || activityDate > trip.end_date) {
        throw badRequest('Activity date must fall within the trip date range', [{ field: 'activityDate', message: `Date must be between ${trip.start_date} and ${trip.end_date}` }], 'DATE_OUT_OF_RANGE');
      }
      const info = db.prepare(
        'INSERT INTO trip_activities (trip_id, title, activity_date, start_time, location, notes) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(trip.id, title, activityDate, startTime, location, notes);
      const activity = db.prepare('SELECT * FROM trip_activities WHERE id = ?').get(info.lastInsertRowid);
      res.status(201).json({ activity: mapActivity(activity) });
    } catch (err) { next(err); }
  });

  const getOwnedActivity = (id, userId) => {
    const row = db.prepare(
      `SELECT a.*, t.user_id, t.start_date AS trip_start, t.end_date AS trip_end
       FROM trip_activities a JOIN trips t ON t.id = a.trip_id WHERE a.id = ?`
    ).get(id);
    if (!row) throw notFound('Activity not found', 'ACTIVITY_NOT_FOUND');
    if (row.user_id !== userId) throw forbidden('You do not own this activity');
    return row;
  };

  router.put('/activities/:id', auth, validate({ params: idParams, body: activityUpdateSchema }), (req, res, next) => {
    try {
      const existing = getOwnedActivity(req.params.id, req.user.id);
      const merged = {
        title: req.body.title ?? existing.title,
        activityDate: req.body.activityDate ?? existing.activity_date,
        startTime: req.body.startTime !== undefined ? req.body.startTime : existing.start_time,
        location: req.body.location !== undefined ? req.body.location : existing.location,
        notes: req.body.notes !== undefined ? req.body.notes : existing.notes,
      };
      if (merged.activityDate < existing.trip_start || merged.activityDate > existing.trip_end) {
        throw badRequest('Activity date must fall within the trip date range', [{ field: 'activityDate', message: `Date must be between ${existing.trip_start} and ${existing.trip_end}` }], 'DATE_OUT_OF_RANGE');
      }
      db.prepare('UPDATE trip_activities SET title = ?, activity_date = ?, start_time = ?, location = ?, notes = ? WHERE id = ?')
        .run(merged.title, merged.activityDate, merged.startTime, merged.location, merged.notes, existing.id);
      const activity = db.prepare('SELECT * FROM trip_activities WHERE id = ?').get(existing.id);
      res.json({ activity: mapActivity(activity) });
    } catch (err) { next(err); }
  });

  router.delete('/activities/:id', auth, validate({ params: idParams }), (req, res, next) => {
    try {
      const existing = getOwnedActivity(req.params.id, req.user.id);
      db.prepare('DELETE FROM trip_activities WHERE id = ?').run(existing.id);
      res.status(204).end();
    } catch (err) { next(err); }
  });

  // ---------------- Expenses ----------------
  router.get('/trips/:tripId/expenses', auth, validate({ params: tripIdParams }), (req, res, next) => {
    try {
      const trip = requireOwnedTrip(req.params.tripId, req.user.id);
      const rows = db.prepare('SELECT * FROM expenses WHERE trip_id = ? ORDER BY expense_date ASC, id ASC').all(trip.id);
      res.json({ data: rows.map(mapExpense) });
    } catch (err) { next(err); }
  });

  router.post('/trips/:tripId/expenses', auth, validate({ params: tripIdParams, body: expenseCreateSchema }), (req, res, next) => {
    try {
      const trip = requireOwnedTrip(req.params.tripId, req.user.id);
      const { category, description, amount, expenseDate } = req.body;
      if (expenseDate < trip.start_date || expenseDate > trip.end_date) {
        throw badRequest('Expense date must fall within the trip date range', [{ field: 'expenseDate', message: `Date must be between ${trip.start_date} and ${trip.end_date}` }], 'DATE_OUT_OF_RANGE');
      }
      const info = db.prepare(
        'INSERT INTO expenses (trip_id, category, description, amount, expense_date) VALUES (?, ?, ?, ?, ?)'
      ).run(trip.id, category, description, roundMoney(amount), expenseDate);
      const expense = db.prepare('SELECT * FROM expenses WHERE id = ?').get(info.lastInsertRowid);
      res.status(201).json({ expense: mapExpense(expense) });
    } catch (err) { next(err); }
  });

  const getOwnedExpense = (id, userId) => {
    const row = db.prepare(
      `SELECT e.*, t.user_id, t.start_date AS trip_start, t.end_date AS trip_end
       FROM expenses e JOIN trips t ON t.id = e.trip_id WHERE e.id = ?`
    ).get(id);
    if (!row) throw notFound('Expense not found', 'EXPENSE_NOT_FOUND');
    if (row.user_id !== userId) throw forbidden('You do not own this expense');
    return row;
  };

  router.put('/expenses/:id', auth, validate({ params: idParams, body: expenseUpdateSchema }), (req, res, next) => {
    try {
      const existing = getOwnedExpense(req.params.id, req.user.id);
      const merged = {
        category: req.body.category ?? existing.category,
        description: req.body.description ?? existing.description,
        amount: req.body.amount ?? Number(existing.amount),
        expenseDate: req.body.expenseDate ?? existing.expense_date,
      };
      if (merged.expenseDate < existing.trip_start || merged.expenseDate > existing.trip_end) {
        throw badRequest('Expense date must fall within the trip date range', [{ field: 'expenseDate', message: `Date must be between ${existing.trip_start} and ${existing.trip_end}` }], 'DATE_OUT_OF_RANGE');
      }
      db.prepare('UPDATE expenses SET category = ?, description = ?, amount = ?, expense_date = ? WHERE id = ?')
        .run(merged.category, merged.description, roundMoney(merged.amount), merged.expenseDate, existing.id);
      const expense = db.prepare('SELECT * FROM expenses WHERE id = ?').get(existing.id);
      res.json({ expense: mapExpense(expense) });
    } catch (err) { next(err); }
  });

  router.delete('/expenses/:id', auth, validate({ params: idParams }), (req, res, next) => {
    try {
      const existing = getOwnedExpense(req.params.id, req.user.id);
      db.prepare('DELETE FROM expenses WHERE id = ?').run(existing.id);
      res.status(204).end();
    } catch (err) { next(err); }
  });

  return router;
}
