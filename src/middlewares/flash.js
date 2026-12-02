import config from '../config/index.js';

const FLASH_COOKIE = 'flash';

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProduction,
    path: '/'
  };
}

function setFlash(res, type, message) {
  res.cookie(
    FLASH_COOKIE,
    JSON.stringify({ type, message }),
    {
      ...cookieOptions(),
      maxAge: 15000,
      signed: true
    }
  );
}

function flashMessages(req, res, next) {
  const raw = req.signedCookies ? req.signedCookies[FLASH_COOKIE] : null;

  if (raw) {
    try {
      res.locals.flash = JSON.parse(raw);
    } catch (_error) {
      res.locals.flash = null;
    }

    res.clearCookie(FLASH_COOKIE, cookieOptions());
  } else {
    res.locals.flash = null;

    if (req.cookies && req.cookies[FLASH_COOKIE]) {
      res.clearCookie(FLASH_COOKIE, cookieOptions());
    }
  }

  next();
}

export {
  setFlash,
  flashMessages
};
