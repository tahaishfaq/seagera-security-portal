import { ValidationError } from "yup";
import {
  errorResponse,
  errorResponseFromUnknown,
  successResponse,
} from "@/lib/api-response";
import { getAdminTicketById } from "@/lib/data/tickets";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/permissions";
import { ROLES } from "@/constants/roles";
import { ticketUpdateSchema } from "@/validations/ticket.schema";

function isClosedishStatus(s) {
  return s === "CLOSED" || s === "RESOLVED";
}

/**
 * @param {Request} _req
 * @param {{ params: Promise<{ id: string }> }} ctx
 */
export async function GET(_req, ctx) {
  try {
    await requireAdmin();
    const { id } = await ctx.params;
    const ticket = await getAdminTicketById(id);
    if (!ticket) {
      return errorResponse("Ticket not found", 404, "NOT_FOUND");
    }
    return successResponse({ ticket });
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
    await requireAdmin();
    const { id } = await ctx.params;
    const existing = await prisma.ticket.findUnique({ where: { id } });
    if (!existing) {
      return errorResponse("Ticket not found", 404, "NOT_FOUND");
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

    const data = await ticketUpdateSchema.validate(body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (data.assignedToId) {
      const assignee = await prisma.user.findUnique({
        where: { id: data.assignedToId },
        select: { id: true, role: true },
      });
      if (!assignee || (assignee.role !== ROLES.ADMIN && assignee.role !== ROLES.TECHNICIAN)) {
        return errorResponse("Invalid assignee", 400, "VALIDATION");
      }
    }

    /** @type {Record<string, unknown>} */
    const patch = { ...data };

    if (data.status !== undefined) {
      const wasClosedish = isClosedishStatus(existing.status);
      const willClosedish = isClosedishStatus(data.status);
      if (willClosedish && !wasClosedish) {
        patch.closedAt = new Date();
      }
      if (!willClosedish && wasClosedish) {
        patch.closedAt = null;
      }
    }

    const ticket = await prisma.ticket.update({
      where: { id },
      data: patch,
    });
    return successResponse({ ticket });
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

export async function DELETE() {
  try {
    await requireAdmin();
  } catch (err) {
    const mapped = errorResponseFromUnknown(err);
    if (mapped) return mapped;
    throw err;
  }
  return errorResponse("Not implemented yet", 501, "NOT_IMPLEMENTED");
}
