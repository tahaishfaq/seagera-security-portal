import { auth } from "@/lib/auth";

/** @returns {Promise<import("next-auth").Session | null>} */
export async function getServerSession() {
  return auth();
}
