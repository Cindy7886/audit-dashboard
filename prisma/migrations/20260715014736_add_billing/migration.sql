-- AlterTable
ALTER TABLE "Engagement" ADD COLUMN     "billed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "billedDate" TIMESTAMP(3);
