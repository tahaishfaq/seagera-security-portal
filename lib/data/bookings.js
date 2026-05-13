import { ROLES } from "@/constants/roles";
import { prisma } from "@/lib/prisma";

const listSelect = {
  id: true,
  bookingNumber: true,
  bookingType: true,
  status: true,
  date: true,
  startTime: true,
  endTime: true,
  address: true,
  updatedAt: true,
  customer: { select: { id: true, companyName: true, customerNumber: true } },
  lead: { select: { id: true, companyName: true } },
  relatedTicket: { select: { id: true, ticketNumber: true, subject: true } },
  assignedTechnician: { select: { id: true, name: true, email: true } },
};

export async function listAdminBookings() {
  return prisma.booking.findMany({
    orderBy: [{ date: "desc" }, { startTime: "desc" }],
    take: 500,
    select: listSelect,
  });
}

/**
 * @param {string} userId
 */
export async function listTechnicianBookings(userId) {
  return prisma.booking.findMany({
    where: { assignedTechnicianId: userId },
    orderBy: [{ date: "desc" }, { startTime: "desc" }],
    take: 500,
    select: listSelect,
  });
}

/** Admin + technician users eligible for booking assignment. */
export async function listAssignableStaffForBookings() {
  return prisma.user.findMany({
    where: { role: { in: [ROLES.ADMIN, ROLES.TECHNICIAN] } },
    select: { id: true, name: true, email: true, role: true },
    orderBy: [{ name: "asc" }, { email: "asc" }],
  });
}

/**
 * @param {string} id
 */
export async function getBookingById(id) {
  return prisma.booking.findUnique({
    where: { id },
    include: {
      customer: {
        select: { id: true, companyName: true, customerNumber: true, email: true },
      },
      lead: { select: { id: true, companyName: true, email: true } },
      relatedTicket: { select: { id: true, ticketNumber: true, subject: true } },
      assignedTechnician: { select: { id: true, name: true, email: true } },
      createdBy: { select: { id: true, name: true, email: true } },
      _count: {
        select: { serviceReports: true, documents: true },
      },
    },
  });
}

