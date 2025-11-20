// Admin authentication
// Token is checked client-side by hashing token+salt and comparing to this hash.
// Change these values and rebuild to set your own credentials.
export const ADMIN_SALT = 'k7sPaz2QwM5yC9uR1vX3tL8bN0hD4G6J'
// SHA-256 hex of 'admin-token-demo' + ADMIN_SALT
export const ADMIN_TOKEN_HASH = '50154ec10e1d6fa2fe0571d1de18f24f49afd49efab27e3ec84a783de19e5569'

// Durée d'expiration de session admin (ms)
export const ADMIN_SESSION_TTL_MS = 2 * 60 * 60 * 1000 // 2 heures
