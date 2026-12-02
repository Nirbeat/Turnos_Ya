import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import swaggerUi from 'swagger-ui-express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

const specPath = path.join(__dirname, '..', '..', 'docs', 'openapi.yaml');

router.get('/openapi.yaml', (req, res) => {
  res.setHeader('Content-Type', 'application/yaml; charset=utf-8');
  res.sendFile(specPath);
});

router.use(
  '/',
  swaggerUi.serve,
  swaggerUi.setup(null, {
    customSiteTitle: 'TurnosYa API',
    swaggerOptions: {
      url: '/api-docs/openapi.yaml',
      persistAuthorization: true
    }
  })
);

export default router;
