import { randomBytes } from "node:crypto";
import { ROLES } from "@/constants/roles";
import { prisma } from "@/lib/prisma";

const listSelect = {
  id: true,
  ticketNumber: true,
  subject: true,
  source: true,
  priority: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  customer: { select: { id: true, companyName: true, customerNumber: true } },
  lead: { select: { id: true, companyName: true } },
  assignedTo: { select: { id: true, name: true, email: true } },
};

export async function listAdminTickets() {
  return prisma.ticket.findMany({
    orderBy: { updatedAt: "desc" },
    take: 500,
    select: listSelect,
  });
}

/** Admin + technician users eligible for ticket assignment. */
export async function listAssignableStaffForTickets() {
  return prisma.user.findMany({
    where: { role: { in: [ROLES.ADMIN, ROLES.TECHNICIAN] } },
    select: { id: true, name: true, email: true },
    orderBy: [{ name: "asc" }, { email: "asc" }],
  });
}

/**
 * @param {string} id
 */
export async function getAdminTicketById(id) {
  return prisma.ticket.findUnique({
    where: { id },
    include: {
      customer: {
        select: { id: true, companyName: true, customerNumber: true, email: true },
      },
      lead: { select: { id: true, companyName: true, email: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
      createdBy: { select: { id: true, name: true, email: true } },
      replies: {
        orderBy: { createdAt: "asc" },
        include: {
          author: { select: { id: true, name: true, email: true } },
        },
      },
      internalNotes: {
        orderBy: { createdAt: "asc" },
        include: {
          author: { select: { id: true, name: true, email: true } },
        },
      },
      _count: {
        select: { documents: true, bookings: true },
      },
    },
  });
}

/** Unique ticket number (not strictly sequential; avoids races on concurrent creates). */
export function newTicketNumber() {
  return `TCK-${randomBytes(4).toString("hex").toUpperCase()}`;
}
