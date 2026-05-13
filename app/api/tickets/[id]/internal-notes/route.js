import { ValidationError } from "yup";
import {
  errorResponse,
  errorResponseFromUnknown,
  successResponse,
} from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/permissions";
import { ticketInternalNoteCreateSchema } from "@/validations/ticket.schema";

/**
 * @param {Request} req
 * @param {{ params: Promise<{ id: string }> }} ctx
 */
export async function POST(req, ctx) {
  try {
    const user = await requireAdmin();
    const { id: ticketId } = await ctx.params;

    const ticket = await prisma.ticket.findUnique({ where: { id: ticketId }, select: { id: true } });
    if (!ticket) {
      return errorResponse("Ticket not found", 404, "NOT_FOUND");
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return errorResponse("Invalid JSON body", 400, "VALIDATION");
    }

    const data = await ticketInternalNoteCreateSchema.validate(body, {
      abortEarly: false,
      stripUnknown: true,
    });

    const note = await prisma.ticketInternalNote.create({
      data: {
        ticketId,
        authorId: user.id,
        note: data.note,
      },
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
    });

    return successResponse({ note }, 201);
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
