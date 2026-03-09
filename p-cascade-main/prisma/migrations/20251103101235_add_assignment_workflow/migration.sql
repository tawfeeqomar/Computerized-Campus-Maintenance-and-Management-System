-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "NotificationType" ADD VALUE 'POST_COMPLETED';
ALTER TYPE "NotificationType" ADD VALUE 'POST_PENDING_FINALIZATION';

-- AlterTable
ALTER TABLE "posts" ADD COLUMN     "assigned_at" TIMESTAMP(3),
ADD COLUMN     "assigned_by" TEXT,
ADD COLUMN     "completed_at" TIMESTAMP(3),
ADD COLUMN     "completed_by" TEXT,
ADD COLUMN     "completion_notes" TEXT,
ADD COLUMN     "pending_finalization" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "posts_assigned_to_idx" ON "posts"("assigned_to");

-- CreateIndex
CREATE INDEX "posts_pending_finalization_idx" ON "posts"("pending_finalization");
