import config from '../config/index.js';
import * as authService from '../services/auth.service.js';
import { verifyToken } from '../utils/token.js';
import { setFlash } from './flash.js';

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProduction,
    path: '/'
  };
}

function setAuthCookie(res, token) {
  res.cookie(config.jwt.cookieName, token, {
    ...cookieOptions(),
    maxAge: config.jwt.cookieMaxAgeMs
  });
}

function clearAuthCookie(res) {
  res.clearCookie(config.jwt.cookieName, cookieOptions());
}

async function authenticate(req, res, next) {
  const token = req.cookies ? req.cookies[config.jwt.cookieName] : null;
  req.user = null;

  if (token) {
    try {
      const payload = verifyToken(token);
      const user = await authService.getUserById(payload.sub);

      if (user) {
        req.user = user;
      } else {
        clearAuthCookie(res);
      }
    } catch (_error) {
      clearAuthCookie(res);
    }
  }

  res.locals.user = req.user;
  next();
}

function requireAuth(req, res, next) {
  if (req.user) {
    return next();
  }

  setFlash(res, 'error', 'Iniciá sesión para continuar.');
  return res.redirect(`/login?next=${encodeURIComponent(req.originalUrl)}`);
}

function guestOnly(req, res, next) {
  if (req.user) {
    return res.redirect('/horarios');
  }

  return next();
}

export {
  authenticate,
  requireAuth,
  guestOnly,
  setAuthCookie,
  clearAuthCookie
};
