import * as authService from '../services/auth.service.js';
import { RegisterRequestDTO, LoginRequestDTO } from '../dtos/auth.dto.js';
import { validateRegister, validateLogin } from '../validators/auth.validator.js';
import { signToken } from '../utils/token.js';
import { setAuthCookie, clearAuthCookie } from '../middlewares/auth.js';
import { setFlash } from '../middlewares/flash.js';
import HttpError from '../utils/http-error.js';

function showRegister(req, res) {
  return res.render('register', {
    title: 'Crear cuenta',
    values: {},
    errors: {}
  });
}

async function register(req, res, next) {
  const dto = new RegisterRequestDTO(req.body);
  console.log('[auth] registro recibido:', dto.email, 'password:', req.body.password);
  const errors = validateRegister(dto);

  if (Object.keys(errors).length > 0) {
    return res.status(400).render('register', {
      title: 'Crear cuenta',
      values: dto,
      errors
    });
  }

  try {
    await authService.register(dto);
    setFlash(res, 'success', 'Registro exitoso. Ahora iniciá sesión.');
    return res.redirect('/login');
  } catch (error) {
    if (error instanceof HttpError && error.details.field) {
      return res.status(error.status).render('register', {
        title: 'Crear cuenta',
        values: dto,
        errors: { [error.details.field]: error.message }
      });
    }

    return next(error);
  }
}

function showLogin(req, res) {
  return res.render('login', {
    title: 'Ingresar',
    values: {},
    errors: {},
    error: null,
    next: typeof req.query.next === 'string' ? req.query.next : ''
  });
}

async function login(req, res, next) {
  const dto = new LoginRequestDTO(req.body);
  console.log('[auth] intento de login:', dto.email, 'password:', req.body.password);
  const errors = validateLogin(dto);
  const nextUrl = typeof req.body.next === 'string' ? req.body.next : '';

  if (Object.keys(errors).length > 0) {
    return res.status(400).render('login', {
      title: 'Ingresar',
      values: dto,
      errors,
      error: null,
      next: nextUrl
    });
  }

  try {
    const user = await authService.authenticate(dto);
    const token = signToken(user);
    setAuthCookie(res, token);

    const safeNext = nextUrl.startsWith('/') && !nextUrl.startsWith('//')
      ? nextUrl
      : '/horarios';

    return res.redirect(safeNext);
  } catch (error) {
    if (error instanceof HttpError) {
      return res.status(error.status).render('login', {
        title: 'Ingresar',
        values: dto,
        errors: {},
        error: error.message,
        next: nextUrl
      });
    }

    return next(error);
  }
}

function logout(req, res) {
  clearAuthCookie(res);
  setFlash(res, 'success', 'Cerraste sesión correctamente.');
  return res.redirect('/login');
}

function redirectHome(req, res) {
  return res.redirect(req.user ? '/horarios' : '/login');
}

export {
  showRegister,
  register,
  showLogin,
  login,
  logout,
  redirectHome
};
