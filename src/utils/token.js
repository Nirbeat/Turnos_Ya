import jwt from 'jsonwebtoken';
import config from '../config/index.js';

function signToken(user) {
  return jwt.sign(
    { sub: String(user.id) },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
}

function verifyToken(token) {
  return jwt.verify(token, config.jwt.secret);
}

export {
  signToken,
  verifyToken
};
