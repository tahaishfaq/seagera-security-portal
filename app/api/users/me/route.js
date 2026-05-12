import { auth } from "@/lib/auth";
import { errorResponse, successResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

/**
 * @param {Request} req
 */
export async function PATCH(req) {
  const session = await auth();
  if (!session?.user?.id) {
    return errorResponse("Unauthorized", 401, "UNAUTHORIZED");
  }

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
    where: { id: session.user.id },
    data: { locale: loc },
  });

  return successResponse({ locale: loc });
}
