import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { config } from './config.js';
import { openApiSpec } from './swagger.js';
import { authRouter } from './routes/auth.js';
import { profileRouter } from './routes/profile.js';
import { catalogueRouter } from './routes/catalogue.js';
import { flightsRouter } from './routes/flights.js';
import { savedFlightsRouter } from './routes/savedFlights.js';
import { tripsRouter } from './routes/trips.js';
import { adminRouter } from './routes/admin.js';
import { bookingsRouter } from './routes/bookings.js';
import { policiesRouter } from './routes/policies.js';
import { assistantRouter } from './routes/assistant.js';
import { notFoundHandler, errorHandler } from './middleware/error.js';

export function createApp(db, options = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: options.corsOrigin ?? config.corsOrigin }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'FlyMate API' }));

  app.use('/api/auth', authRouter(db));
  app.use('/api/profile', profileRouter(db));
  app.use('/api', catalogueRouter(db));
  app.use('/api/flights', flightsRouter(db));
  app.use('/api/saved-flights', savedFlightsRouter(db));
  app.use('/api', tripsRouter(db));
  app.use('/api/admin', adminRouter(db));
  app.use('/api/bookings', bookingsRouter(db));
  app.use('/api/policies', policiesRouter(db));
  app.use('/api', assistantRouter(db));
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
