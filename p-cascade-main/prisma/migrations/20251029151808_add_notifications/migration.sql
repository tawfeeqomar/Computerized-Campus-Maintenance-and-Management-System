-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('POST_CREATED', 'POST_VIEWED', 'POST_STATUS_CHANGED', 'POST_ASSIGNED', 'POST_RESOLVED', 'POST_COMMENTED', 'POST_UPDATED', 'POST_DELETED', 'USER_MENTIONED', 'ASSIGNMENT_REMINDER', 'RESOLUTION_REMINDER');

-- CreateEnum
CREATE TYPE "NotificationChannel" AS ENUM ('IN_APP', 'EMAIL', 'PUSH', 'SMS');

-- CreateEnum
CREATE TYPE "NotificationPriority" AS ENUM ('LOW', 'NORMAL', 'HIGH', 'URGENT');

-- CreateEnum
CREATE TYPE "DigestFrequency" AS ENUM ('HOURLY', 'DAILY', 'WEEKLY');

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "data" JSONB,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "read_at" TIMESTAMP(3),
    "channel" "NotificationChannel" NOT NULL DEFAULT 'IN_APP',
    "priority" "NotificationPriority" NOT NULL DEFAULT 'NORMAL',
    "action_url" TEXT,
    "post_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_preferences" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "email_post_created" BOOLEAN NOT NULL DEFAULT true,
    "email_post_viewed" BOOLEAN NOT NULL DEFAULT true,
    "email_status_changed" BOOLEAN NOT NULL DEFAULT true,
    "email_post_assigned" BOOLEAN NOT NULL DEFAULT true,
    "email_post_resolved" BOOLEAN NOT NULL DEFAULT true,
    "email_post_commented" BOOLEAN NOT NULL DEFAULT true,
    "push_post_created" BOOLEAN NOT NULL DEFAULT true,
    "push_post_viewed" BOOLEAN NOT NULL DEFAULT false,
    "push_status_changed" BOOLEAN NOT NULL DEFAULT true,
    "push_post_assigned" BOOLEAN NOT NULL DEFAULT true,
    "push_post_resolved" BOOLEAN NOT NULL DEFAULT true,
    "in_app_post_created" BOOLEAN NOT NULL DEFAULT true,
    "in_app_post_viewed" BOOLEAN NOT NULL DEFAULT true,
    "in_app_status_changed" BOOLEAN NOT NULL DEFAULT true,
    "in_app_post_assigned" BOOLEAN NOT NULL DEFAULT true,
    "in_app_post_resolved" BOOLEAN NOT NULL DEFAULT true,
    "quiet_hours_enabled" BOOLEAN NOT NULL DEFAULT false,
    "quiet_hours_start" TEXT,
    "quiet_hours_end" TEXT,
    "digest_enabled" BOOLEAN NOT NULL DEFAULT false,
    "digest_frequency" "DigestFrequency" NOT NULL DEFAULT 'DAILY',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notification_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "post_views" (
    "id" TEXT NOT NULL,
    "post_id" TEXT NOT NULL,
    "viewed_by" TEXT NOT NULL,
    "viewed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "post_views_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "notifications_user_id_read_idx" ON "notifications"("user_id", "read");

-- CreateIndex
CREATE INDEX "notifications_user_id_created_at_idx" ON "notifications"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "notifications_post_id_idx" ON "notifications"("post_id");

-- CreateIndex
CREATE UNIQUE INDEX "notification_preferences_user_id_key" ON "notification_preferences"("user_id");

-- CreateIndex
CREATE INDEX "post_views_post_id_idx" ON "post_views"("post_id");

-- CreateIndex
CREATE INDEX "post_views_viewed_by_idx" ON "post_views"("viewed_by");

-- CreateIndex
CREATE INDEX "post_views_viewed_at_idx" ON "post_views"("viewed_at");

-- CreateIndex
CREATE UNIQUE INDEX "post_views_post_id_viewed_by_key" ON "post_views"("post_id", "viewed_by");

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_preferences" ADD CONSTRAINT "notification_preferences_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "post_views" ADD CONSTRAINT "post_views_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "post_views" ADD CONSTRAINT "post_views_viewed_by_fkey" FOREIGN KEY ("viewed_by") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
