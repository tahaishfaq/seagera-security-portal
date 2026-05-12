import { NextResponse } from "next/server";

/**
 * Next.js 16 route proxy (replaces deprecated middleware naming).
 * TODO(Phase 5): auth redirects, public routes, and role-based section access.
 * Deep checks remain in API routes and server actions.
 */
export function proxy(_request) {
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
