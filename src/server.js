import app from './app.js';
import config from './config/index.js';
import { connectDatabase } from './config/database.js';

async function start() {
  try {
    await connectDatabase();

    app.listen(config.port, () => {
      console.log(`TurnosYa disponible en http://localhost:${config.port}`);
      console.log(`Swagger disponible en http://localhost:${config.port}/api-docs`);
    });
  } catch (error) {
    console.error('No se pudo iniciar TurnosYa:', error.message);
    process.exit(1);
  }
}

start();
