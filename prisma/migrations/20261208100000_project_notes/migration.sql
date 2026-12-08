-- AlterTable
ALTER TABLE "Project" ADD COLUMN "notes" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Project" ADD COLUMN "notesUpdatedAt" DATETIME;
