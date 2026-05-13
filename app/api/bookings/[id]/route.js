import { ValidationError } from "yup";
import {
  errorResponse,
  errorResponseFromUnknown,
  successResponse,
} from "@/lib/api-response";
import { getBookingById } from "@/lib/data/bookings";
import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";
import { ROLES } from "@/constants/roles";
import { canAccessBooking, requireAuth } from "@/lib/permissions";
import { bookingUpdateSchema } from "@/validations/booking.schema";

/**
 * @param {Request} _req
 * @param {{ params: Promise<{ id: string }> }} ctx
 */
export async function GET(_req, ctx) {
  try {
    const user = await requireAuth();
    const { id } = await ctx.params;
    const booking = await getBookingById(id);
    if (!booking) {
      return errorResponse("Booking not found", 404, "NOT_FOUND");
    }
    if (!canAccessBooking(user, booking)) {
      return errorResponse("Forbidden", 403, "FORBIDDEN");
    }
    return successResponse({ booking });
  } catch (err) {
    const mapped = errorResponseFromUnknown(err);
    if (mapped) return mapped;
    console.error(err);
    return errorResponse("Internal server error", 500, "INTERNAL");
  }
}

/**
 * @param {Request} req
 * @param {{ params: Promise<{ id: string }> }} ctx
 */
export async function PATCH(req, ctx) {
  try {
    const user = await requireAuth();
    const { id } = await ctx.params;
    const existing = await prisma.booking.findUnique({ where: { id } });
    if (!existing) {
      return errorResponse("Booking not found", 404, "NOT_FOUND");
    }
    if (!canAccessBooking(user, existing)) {
      return errorResponse("Forbidden", 403, "FORBIDDEN");
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return errorResponse("Invalid JSON body", 400, "VALIDATION");
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return errorResponse("Expected a JSON object", 400, "VALIDATION");
    }
    if (Object.keys(body).length === 0) {
      return errorResponse("Provide at least one field to update", 400, "VALIDATION");
    }

    const data = await bookingUpdateSchema.validate(body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (user.role !== ROLES.ADMIN) {
      const allowedTechFields = new Set(["status", "notes"]);
      const disallowed = Object.keys(data).filter((key) => !allowedTechFields.has(key));
      if (disallowed.length > 0) {
        return errorResponse(
          "Technicians can only update booking status and notes",
          403,
          "FORBIDDEN"
        );
      }
    }

    if (user.role === ROLES.ADMIN) {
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
        const customerId = data.customerId ?? existing.customerId;
        const leadId = data.leadId ?? existing.leadId;
        if (customerId && ticket.customerId && ticket.customerId !== customerId) {
          return errorResponse(
            "Related ticket belongs to a different customer",
            400,
            "VALIDATION"
          );
        }
        if (leadId && ticket.leadId && ticket.leadId !== leadId) {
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
    }

    const booking = await prisma.booking.update({
      where: { id },
      data,
    });

    await writeAuditLog({
      userId: user.id,
      action: "booking.update",
      entityType: "Booking",
      entityId: booking.id,
      metadata: {
        fields: Object.keys(data),
        status: booking.status,
      },
    });

    return successResponse({ booking });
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

/**
 * @param {Request} _req
 * @param {{ params: Promise<{ id: string }> }} ctx
 */
export async function DELETE(_req, ctx) {
  try {
    const user = await requireAuth();
    if (user.role !== ROLES.ADMIN) {
      return errorResponse("Forbidden", 403, "FORBIDDEN");
    }
    const { id } = await ctx.params;
    const existing = await prisma.booking.findUnique({
      where: { id },
      select: { id: true, bookingNumber: true },
    });
    if (!existing) {
      return errorResponse("Booking not found", 404, "NOT_FOUND");
    }

    await prisma.booking.delete({ where: { id } });
    await writeAuditLog({
      userId: user.id,
      action: "booking.delete",
      entityType: "Booking",
      entityId: existing.id,
      metadata: { bookingNumber: existing.bookingNumber },
    });
    return successResponse({ deleted: true });
  } catch (err) {
    const mapped = errorResponseFromUnknown(err);
    if (mapped) return mapped;
    console.error(err);
    return errorResponse("Internal server error", 500, "INTERNAL");
  }
}
