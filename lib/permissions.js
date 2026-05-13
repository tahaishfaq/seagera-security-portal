/**
 * Server-side permission helpers (Phase 6).
 * Never trust role from the client or Zustand alone.
 */

import { ROLES } from "@/constants/roles";
import { prisma } from "@/lib/prisma";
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

export async function requireAdmin() {
  return requireRole(ROLES.ADMIN);
}

export async function requireTechnician() {
  return requireRole(ROLES.TECHNICIAN);
}

export async function requireCustomer() {
  return requireRole(ROLES.CUSTOMER);
}

/**
 * @param {AppUser | null} user
 * @param {string} customerId
 */
export async function canAccessCustomer(user, customerId) {
  if (!user || !customerId) return false;
  if (user.role === ROLES.ADMIN) return true;
  if (user.role === ROLES.CUSTOMER) {
    return user.customerId === customerId;
  }
  if (user.role === ROLES.TECHNICIAN) {
    const [tickets, bookings, reports] = await Promise.all([
      prisma.ticket.count({
        where: { customerId, assignedToId: user.id },
      }),
      prisma.booking.count({
        where: { customerId, assignedTechnicianId: user.id },
      }),
      prisma.serviceReport.count({
        where: { customerId, technicianId: user.id },
      }),
    ]);
    return tickets + bookings + reports > 0;
  }
  return false;
}

/**
 * @param {AppUser | null} user
 * @param {{ customerId: string | null; leadId: string | null; assignedToId: string | null; createdById: string | null }} ticket
 */
export function canAccessTicket(user, ticket) {
  if (!user || !ticket) return false;
  if (user.role === ROLES.ADMIN) return true;
  if (user.role === ROLES.CUSTOMER) {
    return !!(ticket.customerId && ticket.customerId === user.customerId);
  }
  if (user.role === ROLES.TECHNICIAN) {
    return (
      ticket.assignedToId === user.id || ticket.createdById === user.id
    );
  }
  return false;
}

/**
 * @param {AppUser | null} user
 * @param {{
 *   customerId: string | null;
 *   leadId: string | null;
 *   assignedTechnicianId: string | null;
 * }} booking
 */
export function canAccessBooking(user, booking) {
  if (!user || !booking) return false;
  if (user.role === ROLES.ADMIN) return true;
  if (user.role === ROLES.CUSTOMER) {
    return !!(booking.customerId && booking.customerId === user.customerId);
  }
  if (user.role === ROLES.TECHNICIAN) {
    return booking.assignedTechnicianId === user.id;
  }
  return false;
}

/**
 * @param {AppUser | null} user
 * @param {{
 *   visibility: string;
 *   customerId: string | null;
 *   relatedTicketId: string | null;
 * }} document
 */
export async function canAccessDocument(user, document) {
  if (!user || !document) return false;
  if (user.role === ROLES.ADMIN) return true;
  if (user.role === ROLES.TECHNICIAN) return true;
  if (user.role === ROLES.CUSTOMER) {
    if (document.visibility !== "CUSTOMER_VISIBLE") return false;
    if (document.customerId && document.customerId === user.customerId) {
      return true;
    }
    if (document.relatedTicketId) {
      const ticket = await prisma.ticket.findUnique({
        where: { id: document.relatedTicketId },
        select: { customerId: true },
      });
      return !!(ticket?.customerId && ticket.customerId === user.customerId);
    }
    return false;
  }
  return false;
}

/**
 * Create / update service report content (not the same as portal “view sent copy”).
 *
 * @param {AppUser | null} user
 * @param {{ technicianId: string | null }} report
 */
export function canManageServiceReport(user, report) {
  if (!user || !report) return false;
  if (user.role === ROLES.ADMIN) return true;
  if (user.role === ROLES.CUSTOMER) return false;
  if (user.role === ROLES.TECHNICIAN) {
    return report.technicianId === user.id;
  }
  return false;
}

/**
 * Whether this principal may ever see internal ticket notes (caller must still scope to a ticket they can access).
 *
 * @param {AppUser | null} user
 */
export function canViewInternalNotes(user) {
  if (!user) return false;
  return user.role === ROLES.ADMIN || user.role === ROLES.TECHNICIAN;
}

/**
 * @param {AppUser | null} user
 * @param {{ createdById: string | null }} lead
 */
export function canAccessLead(user, lead) {
  if (!user || !lead) return false;
  if (user.role === ROLES.ADMIN) return true;
  if (user.role === ROLES.TECHNICIAN) {
    return lead.createdById === user.id;
  }
  return false;
}
