-- CreateEnum
CREATE TYPE "UserLocale" AS ENUM ('en', 'sv');

-- AlterTable
ALTER TABLE "User" ADD COLUMN "locale" "UserLocale" NOT NULL DEFAULT 'en';
