import HttpError from '../utils/http-error.js';

function notFound(req, res, next) {
  const error = new HttpError(404, 'No encontramos la página que buscás.');
  error.title = 'Página no encontrada';
  next(error);
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const status = error.status >= 400 && error.status < 600 ? error.status : 500;

  if (status >= 500) {
    console.error(error);
  }

  const titles = {
    400: 'No se pudo completar la acción',
    401: 'Necesitás iniciar sesión',
    403: 'Acceso denegado',
    404: 'Página no encontrada',
    409: 'Conflicto',
    500: 'Error inesperado'
  };

  const title = error.title || titles[status] || 'Error';
  const message = status >= 500
    ? 'Ocurrió un error inesperado. Intentá nuevamente.'
    : error.message;

  return res.status(status).render('error', {
    title,
    status,
    message
  });
}

export {
  notFound,
  errorHandler
};
