import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { unauthorized, forbidden } from '../utils/errors.js';

export function authRequired(db) {
  return (req, res, next) => {
    try {
      const header = req.headers.authorization || '';
      if (!header.startsWith('Bearer ')) throw unauthorized('Missing or invalid Authorization header');
      const token = header.slice(7).trim();
      let payload;
      try {
        payload = jwt.verify(token, config.jwtSecret);
      } catch {
        throw unauthorized('Token is invalid or expired');
      }
      const user = db.prepare('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?').get(payload.sub);
      if (!user) throw unauthorized('Account not found');
      if (user.status !== 'active') throw forbidden('Account is blocked', 'ACCOUNT_BLOCKED');
      req.user = user;
      next();
    } catch (err) {
      next(err);
    }
  };
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(forbidden('You do not have permission to access this resource'));
    }
    next();
  };
}
