import {
  errorResponse,
  errorResponseFromUnknown,
  successResponse,
} from "@/lib/api-response";
import { getAdminCustomerById } from "@/lib/data/customers";
import { requireAdmin } from "@/lib/permissions";

/**
 * @param {Request} _req
 * @param {{ params: Promise<{ id: string }> }} ctx
 */
export async function GET(_req, ctx) {
  try {
    await requireAdmin();
    const { id } = await ctx.params;
    const customer = await getAdminCustomerById(id);
    if (!customer) {
      return errorResponse("Customer not found", 404, "NOT_FOUND");
    }
    return successResponse({ customer });
  } catch (err) {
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
  return errorResponse("Not implemented yet", 501, "NOT_IMPLEMENTED");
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
