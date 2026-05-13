import { NextResponse } from "next/server";
import { getJwtFromRequest } from "@/lib/proxy-auth";
import {
  isAuthEntryPath,
  isHomePath,
  isPublicPath,
  redirectToDashboard,
  redirectToLogin,
  requiredRoleForPath,
  roleMatchesPathSection,
} from "@/lib/route-guards";

/**
 * Next.js 16 route proxy (replaces deprecated middleware naming).
 * Public paths, auth entry redirects, and role ↔ URL prefix checks.
 * API routes under `/api` (except `/api/auth`) perform their own authorization.
 */
export async function proxy(request) {
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith("/api/") && !pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  if (isPublicPath(pathname)) {
    const token = await getJwtFromRequest(request);
    const role = typeof token?.role === "string" ? token.role : undefined;

    if (token && (isAuthEntryPath(pathname) || isHomePath(pathname))) {
      return NextResponse.redirect(redirectToDashboard(role, request.nextUrl.origin));
    }
    return NextResponse.next();
  }

  const required = requiredRoleForPath(pathname);
  if (!required) {
    return NextResponse.next();
  }

  const token = await getJwtFromRequest(request);
  const role = typeof token?.role === "string" ? token.role : undefined;

  if (!token || !role) {
    return NextResponse.redirect(
      redirectToLogin(request.nextUrl.origin, pathname, search),
    );
  }

  if (!roleMatchesPathSection(role, pathname)) {
    return NextResponse.redirect(redirectToDashboard(role, request.nextUrl.origin));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
