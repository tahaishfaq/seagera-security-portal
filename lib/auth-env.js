/**
 * Auth.js / NextAuth secret used for JWT decode in proxy and server auth.
 * Prefer AUTH_SECRET; NEXTAUTH_SECRET remains supported for existing .env files.
 */
export function getAuthSecret() {
  return process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "";
}
