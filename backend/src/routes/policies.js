import { Router } from 'express';
import { notFound } from '../utils/errors.js';

const mapPolicy = (row) => ({
  id: row.id,
  slug: row.slug,
  title: row.title,
  summary: row.summary,
  content: row.content,
  updatedAt: row.updated_at,
});

export function policiesRouter(db) {
  const router = Router();

  router.get('/', (req, res, next) => {
    try {
      const rows = db.prepare('SELECT * FROM policies ORDER BY id ASC').all();
      res.json({ data: rows.map(mapPolicy) });
    } catch (err) { next(err); }
  });

  router.get('/:slug', (req, res, next) => {
    try {
      const row = db.prepare('SELECT * FROM policies WHERE slug = ?').get(req.params.slug);
      if (!row) throw notFound('Policy not found', 'POLICY_NOT_FOUND');
      res.json({ policy: mapPolicy(row) });
    } catch (err) { next(err); }
  });

  return router;
}
