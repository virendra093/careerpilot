import crypto from 'crypto';

// Read JWT_SECRET from server environment; generate a strong ephemeral fallback
// in memory if unset so secrets are never hardcoded in source control.
const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

export function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16) {
    return process.env.JWT_SECRET.trim();
  }
  return EPHEMERAL_FALLBACK_SECRET;
}
