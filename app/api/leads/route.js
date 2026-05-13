import { ValidationError } from "yup";
import {
  errorResponse,
  errorResponseFromUnknown,
  successResponse,
} from "@/lib/api-response";
import { listAdminLeads } from "@/lib/data/leads";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/permissions";
import { leadCreateSchema } from "@/validations/lead.schema";

async function notImplemented() {
  return errorResponse("Not implemented yet", 501, "NOT_IMPLEMENTED");
}

export async function GET() {
  try {
    await requireAdmin();
    const leads = await listAdminLeads();
    return successResponse({ leads });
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
    const data = await leadCreateSchema.validate(body, {
      abortEarly: false,
      stripUnknown: true,
    });
    const lead = await prisma.lead.create({
      data: {
        companyName: data.companyName,
        contactPerson: data.contactPerson,
        email: data.email,
        phone: data.phone ?? null,
        address: data.address ?? null,
        source: data.source,
        note: data.note ?? null,
        photoUrl: data.photoUrl ?? null,
        followUpDate: data.followUpDate ?? null,
        status: data.status ?? "NEW",
        createdById: user.id,
      },
    });
    return successResponse({ lead }, 201);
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
