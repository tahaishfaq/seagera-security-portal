import { NextResponse } from "next/server";

const ALLOWED = new Set(["en", "sv"]);

/**
 * Sets `preferred_locale` cookie (UI copy on auth pages) and redirects back.
 * Query: `locale` (en|sv), optional `next` (same-origin path only).
 */
export async function GET(request) {
  const url = new URL(request.url);
  const locale = url.searchParams.get("locale") ?? "";
  const nextRaw = url.searchParams.get("next") ?? "/login";

  if (!ALLOWED.has(locale)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  let pathname = "/login";
  try {
    const resolved = new URL(nextRaw, request.url);
    if (resolved.pathname.startsWith("/") && !resolved.pathname.startsWith("//")) {
      pathname = `${resolved.pathname}${resolved.search}`;
    }
  } catch {
    pathname = "/login";
  }

  const destination = new URL(pathname, request.url);
  const res = NextResponse.redirect(destination);
  res.headers.set("Cache-Control", "no-store, max-age=0");
  res.cookies.set("preferred_locale", locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}
