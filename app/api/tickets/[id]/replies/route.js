import { ValidationError } from "yup";
import {
  errorResponse,
  errorResponseFromUnknown,
  successResponse,
} from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/permissions";
import { ticketReplyCreateSchema } from "@/validations/ticket.schema";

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

    const data = await ticketReplyCreateSchema.validate(body, {
      abortEarly: false,
      stripUnknown: true,
    });

    const reply = await prisma.ticketReply.create({
      data: {
        ticketId,
        authorId: user.id,
        body: data.body,
        visibility: data.visibility,
        replyAs: data.replyAs,
      },
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
    });

    return successResponse({ reply }, 201);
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
