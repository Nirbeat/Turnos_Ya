import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cookieParser from 'cookie-parser';
import { engine } from 'express-handlebars';
import config from './config/index.js';
import routes from './routes/index.js';
import { flashMessages } from './middlewares/flash.js';
import { authenticate } from './middlewares/auth.js';
import { notFound, errorHandler } from './middlewares/errors.js';
import { formatLongDate, formatDateTime } from './utils/datetime.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const handlebars = engine({
  extname: '.hbs',
  defaultLayout: 'main',
  layoutsDir: path.join(__dirname, 'views', 'layouts'),
  partialsDir: path.join(__dirname, 'views', 'partials'),
  helpers: {
    eq: (first, second) => first === second,
    formatMoney(value) {
      return new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency: 'ARS',
        maximumFractionDigits: 0
      }).format(Number(value) || 0);
    },
    formatLongDate,
    formatDateTime,
    percent(value) {
      return `${Number(value) || 0}%`;
    },
    statusLabel(value) {
      if (value === 'confirmed') {
        return 'Confirmado';
      }

      if (value === 'cancelled') {
        return 'Cancelado';
      }

      return value || '';
    },
    statusClass(value) {
      if (value === 'confirmed') {
        return 'success';
      }

      if (value === 'cancelled') {
        return 'danger';
      }

      return 'neutral';
    }
  }
});

app.disable('x-powered-by');
app.engine('hbs', handlebars);
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieParser(config.jwt.secret));
app.use(express.static(path.join(__dirname, 'public')));

app.use((req, res, next) => {
  res.locals.appName = config.appName;
  res.locals.currentYear = new Date().getFullYear();
  res.locals.currentPath = req.path;
  res.locals.cancellationHours = config.cancellationHours;
  next();
});

app.use(flashMessages);
app.use(authenticate);
app.use(routes);

app.use(notFound);
app.use(errorHandler);

export default app;
