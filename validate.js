import { badRequest } from '../utils/errors.js';

export function validate(schemas) {
  return (req, res, next) => {
    try {
      for (const key of ['params', 'query', 'body']) {
        if (!schemas[key]) continue;
        const result = schemas[key].safeParse(req[key]);
        if (!result.success) {
          const details = result.error.issues.map((issue) => ({
            field: issue.path.join('.') || key,
            message: issue.message,
          }));
          throw badRequest('Request validation failed', details);
        }
        if (key === 'query') req.validatedQuery = result.data;
        else req[key] = result.data;
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}
