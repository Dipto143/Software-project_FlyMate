import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');

export const config = {
  port: Number(process.env.PORT || 5050),
  jwtSecret: process.env.JWT_SECRET || 'flymate-dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  dbPath: process.env.DB_PATH || path.join(rootDir, 'database', 'flymate.db'),
  schemaPath: path.join(rootDir, 'database', 'schema.sql'),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS || 10),
  adminEmail: process.env.ADMIN_EMAIL || 'admin@flymate.com',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin123!',
  demoEmail: process.env.DEMO_EMAIL || 'dipto@example.com',
  demoPassword: process.env.DEMO_PASSWORD || 'Traveler123',
};
