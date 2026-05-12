import path from "node:path";
import { fileURLToPath } from "node:url";
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  schema: path.join(__dirname, "prisma", "schema.prisma"),
  migrations: {
    path: path.join(__dirname, "prisma", "migrations"),
    seed: "node --experimental-strip-types prisma/seed.mjs",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
