import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { config } from '../config.js';
import { AppError, badRequest, conflict, unauthorized, forbidden, notFound } from '../utils/errors.js';
import { isValidPassword } from '../utils/validation.js';
import { validate } from '../middleware/validate.js';
import { authRequired } from '../middleware/auth.js';
import { mapUser } from '../services/flights.js';

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.string().trim().email('Valid email is required').max(254),
  password: z.string().refine(isValidPassword, 'Password must be 8–72 characters and include at least one letter and one digit'),
}).strict();

const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
}).strict();

export function authRouter(db) {
  const router = Router();
  const auth = authRequired(db);

  router.post('/register', validate({ body: registerSchema }), (req, res, next) => {
    try {
      const { name, email, password } = req.body;
      const normalizedEmail = email.toLowerCase();
      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
      if (existing) throw conflict('An account with this email already exists', 'EMAIL_EXISTS');
      const passwordHash = bcrypt.hashSync(password, config.bcryptRounds);
      try {
        const info = db.prepare(
          `INSERT INTO users (name, email, password_hash, role, status, created_at)
           VALUES (?, ?, ?, 'traveler', 'active', ?)`
        ).run(name, normalizedEmail, passwordHash, new Date().toISOString());
        const user = db.prepare('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?').get(info.lastInsertRowid);
        res.status(201).json({ user: mapUser(user) });
      } catch (err) {
        if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') throw conflict('An account with this email already exists', 'EMAIL_EXISTS');
        throw err;
      }
    } catch (err) { next(err); }
  });

  router.post('/login', validate({ body: loginSchema }), (req, res, next) => {
    try {
      const { email, password } = req.body;
      const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
      if (!user || !bcrypt.compareSync(password, user.password_hash)) {
        throw unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');
      }
      if (user.status !== 'active') throw forbidden('This account is blocked', 'ACCOUNT_BLOCKED');
      const token = jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
      res.json({ token, user: mapUser(user) });
    } catch (err) { next(err); }
  });

  router.post('/logout', auth, (req, res) => res.status(204).end());

  router.get('/me', auth, (req, res) => {
    res.json({ user: mapUser(req.user) });
  });

  return router;
}
