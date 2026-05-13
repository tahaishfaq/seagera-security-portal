import { randomBytes } from "node:crypto";
import { ValidationError } from "yup";
import {
  errorResponse,
  errorResponseFromUnknown,
  successResponse,
} from "@/lib/api-response";
import {
  listAdminBookings,
  listTechnicianBookings,
} from "@/lib/data/bookings";
import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";
import { ROLES } from "@/constants/roles";
import { requireAuth } from "@/lib/permissions";
import { bookingCreateSchema } from "@/validations/booking.schema";

function newBookingNumber() {
  return `BKG-${randomBytes(4).toString("hex").toUpperCase()}`;
}

/**
 * @param {Request} _req
 */
export async function GET(_req) {
  try {
    const user = await requireAuth();

    if (user.role === ROLES.ADMIN) {
      const bookings = await listAdminBookings();
      return successResponse({ bookings });
    }
    if (user.role === ROLES.TECHNICIAN) {
      const bookings = await listTechnicianBookings(user.id);
      return successResponse({ bookings });
    }
    return errorResponse("Forbidden", 403, "FORBIDDEN");
  } catch (err) {
    const mapped = errorResponseFromUnknown(err);
    if (mapped) return mapped;
    console.error(err);
    return errorResponse("Internal server error", 500, "INTERNAL");
  }
}

/**
 * @param {Request} req
 */
export async function POST(req) {
  try {
    const user = await requireAuth();
    if (user.role !== ROLES.ADMIN) {
      return errorResponse("Forbidden", 403, "FORBIDDEN");
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return errorResponse("Invalid JSON body", 400, "VALIDATION");
    }
    const data = await bookingCreateSchema.validate(body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (!data.customerId && !data.leadId) {
      return errorResponse(
        "Booking must be linked to a customer or a lead",
        400,
        "VALIDATION"
      );
    }
    if (data.customerId && data.leadId) {
      return errorResponse(
        "Booking cannot be linked to both customer and lead",
        400,
        "VALIDATION"
      );
    }

    if (data.customerId) {
      const customer = await prisma.customer.findUnique({
        where: { id: data.customerId },
        select: { id: true },
      });
      if (!customer) return errorResponse("Customer not found", 400, "VALIDATION");
    }
    if (data.leadId) {
      const lead = await prisma.lead.findUnique({
        where: { id: data.leadId },
        select: { id: true },
      });
      if (!lead) return errorResponse("Lead not found", 400, "VALIDATION");
    }
    if (data.relatedTicketId) {
      const ticket = await prisma.ticket.findUnique({
        where: { id: data.relatedTicketId },
        select: { id: true, customerId: true, leadId: true },
      });
      if (!ticket) return errorResponse("Related ticket not found", 400, "VALIDATION");
      if (data.customerId && ticket.customerId && ticket.customerId !== data.customerId) {
        return errorResponse(
          "Related ticket belongs to a different customer",
          400,
          "VALIDATION"
        );
      }
      if (data.leadId && ticket.leadId && ticket.leadId !== data.leadId) {
        return errorResponse(
          "Related ticket belongs to a different lead",
          400,
          "VALIDATION"
        );
      }
    }
    if (data.assignedTechnicianId) {
      const assignee = await prisma.user.findUnique({
        where: { id: data.assignedTechnicianId },
        select: { id: true, role: true },
      });
      if (!assignee || (assignee.role !== ROLES.ADMIN && assignee.role !== ROLES.TECHNICIAN)) {
        return errorResponse("Invalid assignee", 400, "VALIDATION");
      }
    }

    let booking = null;
    for (let i = 0; i < 3; i++) {
      try {
        booking = await prisma.booking.create({
          data: {
            bookingNumber: newBookingNumber(),
            customerId: data.customerId ?? null,
            leadId: data.leadId ?? null,
            relatedTicketId: data.relatedTicketId ?? null,
            bookingType: data.bookingType,
            date: data.date,
            startTime: data.startTime,
            endTime: data.endTime,
            assignedTechnicianId: data.assignedTechnicianId ?? null,
            address: data.address,
            notes: data.notes ?? null,
            status: data.status ?? "SCHEDULED",
            createdById: user.id,
          },
        });
        break;
      } catch (e) {
        const code = e && typeof e === "object" && "code" in e ? e.code : null;
        if (code === "P2002" && i < 2) continue;
        throw e;
      }
    }

    if (!booking) {
      return errorResponse("Could not allocate booking number", 500, "INTERNAL");
    }

    await Promise.all([
      writeAuditLog({
        userId: user.id,
        action: "booking.create",
        entityType: "Booking",
        entityId: booking.id,
        metadata: {
          bookingNumber: booking.bookingNumber,
          bookingType: booking.bookingType,
          status: booking.status,
        },
      }),
      prisma.communicationTimeline.create({
        data: {
          customerId: booking.customerId ?? undefined,
          leadId: booking.leadId ?? undefined,
          type: "BOOKING_CREATED",
          title: `Booking ${booking.bookingNumber} created`,
          description: `${booking.bookingType} on ${booking.date.toISOString().slice(0, 10)} ${booking.startTime}-${booking.endTime}`,
          metadata: {
            bookingId: booking.id,
            bookingNumber: booking.bookingNumber,
          },
          createdById: user.id,
        },
      }),
    ]);

    return successResponse({ booking }, 201);
  } catch (err) {
    if (err instanceof ValidationError) {
      return errorResponse(err.errors[0] ?? err.message, 400, "VALIDATION");
    }
    const mapped = errorResponseFromUnknown(err);
    if (mapped) return mapped;
    console.error(err);
    return errorResponse("Internal server error", 500, "INTERNAL");
  }
}

export async function PATCH() {
  return errorResponse("Not implemented on this route", 405, "METHOD_NOT_ALLOWED");
}

export async function DELETE() {
  return errorResponse("Not implemented on this route", 405, "METHOD_NOT_ALLOWED");
}
