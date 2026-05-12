import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../prisma/generated/client/client";

const globalForPrisma = globalThis;

/** @returns {string} */
function getDatabaseUrl() {
  const raw = process.env.DATABASE_URL;
  const url =
    typeof raw === "string"
      ? raw.trim()
      : raw != null && typeof raw === "object" && "url" in raw && typeof raw.url === "string"
        ? raw.url.trim()
        : "";
  if (!url) {
    throw new Error("DATABASE_URL is not set or is not a valid connection string.");
  }
  return url;
}

function createPrismaClient() {
  const connectionString = getDatabaseUrl();

  const poolConfig = {
    connectionString,
    max: Number(process.env.PG_POOL_MAX ?? 10),
    idleTimeoutMillis: Number(process.env.PG_IDLE_TIMEOUT_MS ?? 20_000),
    connectionTimeoutMillis: Number(process.env.PG_CONNECTION_TIMEOUT_MS ?? 10_000),
    ssl:
      process.env.DATABASE_SSL_REJECT_UNAUTHORIZED === "false"
        ? { rejectUnauthorized: false }
        : undefined,
  };

  const adapter = new PrismaPg(poolConfig);

  return new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });
}

export const prisma =
  globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
