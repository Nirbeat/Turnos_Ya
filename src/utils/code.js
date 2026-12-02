import crypto from 'node:crypto';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateCode() {
  let suffix = '';

  for (let index = 0; index < 6; index += 1) {
    suffix += ALPHABET[crypto.randomInt(0, ALPHABET.length)];
  }

  return `TY-${suffix}`;
}

export { generateCode };
