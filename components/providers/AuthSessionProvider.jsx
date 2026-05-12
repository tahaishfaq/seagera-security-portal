"use client";

import { SessionProvider } from "next-auth/react";

/**
 * @param {{ children: import("react").ReactNode }} props
 */
export function AuthSessionProvider({ children }) {
  return <SessionProvider>{children}</SessionProvider>;
}
