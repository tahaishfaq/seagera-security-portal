import { errorResponse, errorResponseFromUnknown, successResponse } from "@/lib/api-response";
import { requireAuth } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

/**
 * @param {Request} req
 */
export async function PATCH(req) {
  try {
    const sessionUser = await requireAuth();
    let body;
    try {
      body = await req.json();
    } catch {
      return errorResponse("Invalid JSON body", 400, "INVALID_JSON");
    }

    const raw = body?.locale;
    const loc = typeof raw === "string" ? raw.toLowerCase() : "";
    if (loc !== "en" && loc !== "sv") {
      return errorResponse("Invalid locale", 400, "INVALID_LOCALE");
    }

    await prisma.user.update({
      where: { id: sessionUser.id },
      data: { locale: loc },
    });

    return successResponse({ locale: loc });
  } catch (err) {
    const mapped = errorResponseFromUnknown(err);
    if (mapped) return mapped;
    console.error(err);
    return errorResponse("Internal server error", 500, "INTERNAL");
  }
}
