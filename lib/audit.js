import { prisma } from "@/lib/prisma";

/**
 * @param {{ userId?: string | null; action: string; entityType: string; entityId?: string | null; metadata?: unknown; ipAddress?: string | null; userAgent?: string | null }} entry
 */
export async function writeAuditLog(entry) {
  await prisma.auditLog.create({
    data: {
      userId: entry.userId ?? undefined,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId ?? undefined,
      metadata: entry.metadata ?? undefined,
      ipAddress: entry.ipAddress ?? undefined,
      userAgent: entry.userAgent ?? undefined,
    },
  });
}
