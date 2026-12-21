import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';

export function catalogueRouter(db) {
  const router = Router();
  const auth = authRequired(db);

  router.get('/airlines', auth, (req, res) => {
    const rows = db.prepare('SELECT id, code, name FROM airlines ORDER BY name').all();
    res.json({ data: rows });
  });

  router.get('/airports', auth, (req, res) => {
    const rows = db.prepare('SELECT id, iata_code AS iataCode, name, city, country, timezone FROM airports ORDER BY city').all();
    res.json({ data: rows });
  });

  return router;
}
