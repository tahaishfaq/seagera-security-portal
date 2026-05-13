"use client";

import { createContext, useContext } from "react";
import { DEFAULT_LOCALE, normalizeLocale } from "@/lib/i18n";

const AuthLocaleContext = createContext(DEFAULT_LOCALE);

/**
 * @param {{ locale: string; children: import("react").ReactNode }} props
 */
export function AuthLocaleProvider({ locale, children }) {
  return (
    <AuthLocaleContext.Provider value={normalizeLocale(locale)}>{children}</AuthLocaleContext.Provider>
  );
}

export function useAuthLocale() {
  return useContext(AuthLocaleContext);
}
