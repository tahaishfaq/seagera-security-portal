import {
  errorResponse,
  errorResponseFromUnknown,
  successResponse,
} from "@/lib/api-response";
import { listAdminCustomers } from "@/lib/data/customers";
import { requireAdmin } from "@/lib/permissions";

async function notImplemented() {
  return errorResponse("Not implemented yet", 501, "NOT_IMPLEMENTED");
}

export async function GET() {
  try {
    await requireAdmin();
    const customers = await listAdminCustomers();
    return successResponse({ customers });
  } catch (err) {
    const mapped = errorResponseFromUnknown(err);
    if (mapped) return mapped;
    console.error(err);
    return errorResponse("Internal server error", 500, "INTERNAL");
  }
}

export async function POST() {
  try {
    await requireAdmin();
  } catch (err) {
    const mapped = errorResponseFromUnknown(err);
    if (mapped) return mapped;
    throw err;
  }
  return notImplemented();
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
