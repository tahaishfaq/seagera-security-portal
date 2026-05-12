"use server";

import { auth } from "@/lib/auth";

async function guard() {
  const session = await auth();
  if (!session?.user) {
    return { ok: false, error: "Unauthorized" };
  }
  return { ok: true };
}

export async function createCustomerAction() {
  const g = await guard();
  if (!g.ok) return { success: false, error: { message: g.error } };
  return {
    success: false,
    error: { message: "Not implemented", code: "NOT_IMPLEMENTED" },
  };
}

export async function updateCustomerAction() {
  const g = await guard();
  if (!g.ok) return { success: false, error: { message: g.error } };
  return {
    success: false,
    error: { message: "Not implemented", code: "NOT_IMPLEMENTED" },
  };
}
