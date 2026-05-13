import { ValidationError } from "yup";
import {
  errorResponse,
  errorResponseFromUnknown,
  successResponse,
} from "@/lib/api-response";
import { ROLES } from "@/constants/roles";
import { listAdminTickets, newTicketNumber } from "@/lib/data/tickets";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/permissions";
import { ticketCreateSchema } from "@/validations/ticket.schema";

async function notImplemented() {
  return errorResponse("Not implemented yet", 501, "NOT_IMPLEMENTED");
}

export async function GET() {
  try {
    await requireAdmin();
    const tickets = await listAdminTickets();
    return successResponse({ tickets });
  } catch (err) {
    const mapped = errorResponseFromUnknown(err);
    if (mapped) return mapped;
    console.error(err);
    return errorResponse("Internal server error", 500, "INTERNAL");
  }
}

export async function POST(req) {
  try {
    const user = await requireAdmin();
    let body;
    try {
      body = await req.json();
    } catch {
      return errorResponse("Invalid JSON body", 400, "VALIDATION");
    }
    const data = await ticketCreateSchema.validate(body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (data.customerId) {
      const c = await prisma.customer.findUnique({
        where: { id: data.customerId },
        select: { id: true },
      });
      if (!c) return errorResponse("Customer not found", 400, "VALIDATION");
    }
    if (data.leadId) {
      const l = await prisma.lead.findUnique({ where: { id: data.leadId }, select: { id: true } });
      if (!l) return errorResponse("Lead not found", 400, "VALIDATION");
    }
    if (data.assignedToId) {
      const assignee = await prisma.user.findUnique({
        where: { id: data.assignedToId },
        select: { id: true, role: true },
      });
      if (!assignee || (assignee.role !== ROLES.ADMIN && assignee.role !== ROLES.TECHNICIAN)) {
        return errorResponse("Invalid assignee", 400, "VALIDATION");
      }
    }

    let ticket = null;
    let lastErr = null;
    for (let i = 0; i < 3; i++) {
      try {
        ticket = await prisma.ticket.create({
          data: {
            ticketNumber: newTicketNumber(),
            customerId: data.customerId ?? null,
            leadId: data.leadId ?? null,
            subject: data.subject,
            description: data.description,
            source: data.source ?? "ADMIN",
            priority: data.priority ?? "MEDIUM",
            status: data.status ?? "NEW",
            assignedToId: data.assignedToId ?? null,
            createdById: user.id,
          },
        });
        break;
      } catch (e) {
        lastErr = e;
        const code = e && typeof e === "object" && "code" in e ? e.code : null;
        if (code === "P2002" && i < 2) continue;
        throw e;
      }
    }
    if (!ticket) {
      console.error(lastErr);
      return errorResponse("Could not allocate ticket number", 500, "INTERNAL");
    }

    return successResponse({ ticket }, 201);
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
  try {
    await requireAdmin();
  } catch (err) {
    const mapped = errorResponseFromUnknown(err);
    if (mapped) return mapped;
    throw err;
  }
  return notImplemented();
}

export async function DELETE() {
  try {
    await requireAdmin();
  } catch (err) {
    const mapped = errorResponseFromUnknown(err);
    if (mapped) return mapped;
    throw err;
  }
  return notImplemented();
}
