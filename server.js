import { config } from './config.js';
import { openDb, initSchema } from './db.js';
import { createApp } from './app.js';

const db = openDb();
initSchema(db);
const app = createApp(db);

app.listen(config.port, () => {
  console.log(`FlyMate API running at http://localhost:${config.port}`);
  console.log(`Swagger UI: http://localhost:${config.port}/api/docs`);
});
