/**
 * Server-side permission helpers — implement rules in Phase 6.
 * Never trust role from the client or Zustand alone.
 */

import { getServerSession } from "@/lib/session";

/** @typedef {{ id: string; role: string; customerId?: string | null }} AppUser */

/** @returns {Promise<AppUser | null>} */
export async function getCurrentUser() {
  const session = await getServerSession();
  const u = session?.user;
  if (!u?.id || !u.role) return null;
  return {
    id: u.id,
    role: u.role,
    customerId: u.customerId ?? null,
  };
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    const err = new Error("Unauthorized");
    Object.assign(err, { statusCode: 401 });
    throw err;
  }
  return user;
}

/** @param {string} role */
export async function requireRole(role) {
  const user = await requireAuth();
  if (user.role !== role) {
    const err = new Error("Forbidden");
    Object.assign(err, { statusCode: 403 });
    throw err;
  }
  return user;
}

export async function canAccessCustomer() {
  return false;
}

export async function canAccessTicket() {
  return false;
}

export async function canAccessBooking() {
  return false;
}

export async function canAccessDocument() {
  return false;
}

export async function canManageServiceReport() {
  return false;
}

export async function canViewInternalNotes() {
  return false;
}
