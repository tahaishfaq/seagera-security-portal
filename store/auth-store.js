import { create } from "zustand";

/**
 * Mirrors NextAuth session in the client — not a security boundary.
 */
export const useAuthStore = create((set) => ({
  user: null,
  role: null,
  customerId: null,
  isHydrated: false,
  setUser: (payload) =>
    set({
      user: payload.user,
      role: payload.role,
      customerId: payload.customerId ?? null,
      isHydrated: true,
    }),
  clearUser: () =>
    set({
      user: null,
      role: null,
      customerId: null,
      isHydrated: true,
    }),
}));
