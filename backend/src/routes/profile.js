import { Router } from 'express';
import { z } from 'zod';
import { conflict, badRequest, notFound } from '../utils/errors.js';
import { validate } from '../middleware/validate.js';
import { authRequired } from '../middleware/auth.js';
import { mapUser } from '../services/flights.js';

const updateSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.string().trim().email('Valid email is required').max(254),
}).strict();

export function profileRouter(db) {
  const router = Router();
  const auth = authRequired(db);

  router.get('/', auth, (req, res) => {
    const user = db.prepare('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?').get(req.user.id);
    res.json({ user: mapUser(user) });
  });

  router.put('/', auth, validate({ body: updateSchema }), (req, res, next) => {
    try {
      const email = req.body.email.toLowerCase();
      const duplicate = db.prepare('SELECT id FROM users WHERE email = ? AND id <> ?').get(email, req.user.id);
      if (duplicate) throw conflict('An account with this email already exists', 'EMAIL_EXISTS');
      db.prepare('UPDATE users SET name = ?, email = ? WHERE id = ?').run(req.body.name, email, req.user.id);
      const user = db.prepare('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?').get(req.user.id);
      res.json({ user: mapUser(user) });
    } catch (err) { next(err); }
  });

  return router;
}
