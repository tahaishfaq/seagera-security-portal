"use server";

import { auth } from "@/lib/auth";

export async function createServiceReportAction() {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: { message: "Unauthorized" } };
  }
  return {
    success: false,
    error: { message: "Not implemented", code: "NOT_IMPLEMENTED" },
  };
}
