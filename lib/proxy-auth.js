import { getToken } from "next-auth/jwt";
import { getAuthSecret } from "@/lib/auth-env";

/**
 * Whether session cookies use the __Secure- prefix (HTTPS deployments).
 * @param {import("next/server").NextRequest} request
 */
function secureSessionCookies(request) {
  const forwarded = request.headers.get("x-forwarded-proto");
  if (forwarded === "https") return true;
  if (forwarded === "http") return false;
  return request.nextUrl.protocol === "https:";
}

/**
 * Decode Auth.js session JWT from the request (Edge-safe; no Prisma).
 * @param {import("next/server").NextRequest} request
 * @returns {Promise<Record<string, unknown> | null>}
 */
export async function getJwtFromRequest(request) {
  const secret = getAuthSecret();
  if (!secret) return null;
  try {
    return await getToken({
      req: request,
      secret,
      secureCookie: secureSessionCookies(request),
    });
  } catch {
    return null;
  }
}
