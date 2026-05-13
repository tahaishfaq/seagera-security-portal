import { ValidationError } from "yup";
import {
  errorResponse,
  errorResponseFromUnknown,
  successResponse,
} from "@/lib/api-response";
import { getAdminLeadById } from "@/lib/data/leads";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/permissions";
import { leadUpdateSchema } from "@/validations/lead.schema";

/**
 * @param {Request} _req
 * @param {{ params: Promise<{ id: string }> }} ctx
 */
export async function GET(_req, ctx) {
  try {
    await requireAdmin();
    const { id } = await ctx.params;
    const lead = await getAdminLeadById(id);
    if (!lead) {
      return errorResponse("Lead not found", 404, "NOT_FOUND");
    }
    return successResponse({ lead });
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
    const existing = await prisma.lead.findUnique({ where: { id } });
    if (!existing) {
      return errorResponse("Lead not found", 404, "NOT_FOUND");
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

    const data = await leadUpdateSchema.validate(body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (
      data.convertedCustomerId != null &&
      data.convertedCustomerId !== existing.convertedCustomerId
    ) {
      const cust = await prisma.customer.findUnique({
        where: { id: data.convertedCustomerId },
        select: { id: true },
      });
      if (!cust) {
        return errorResponse("Customer not found for conversion link", 400, "VALIDATION");
      }
    }

    const lead = await prisma.lead.update({
      where: { id },
      data,
    });
    return successResponse({ lead });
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
