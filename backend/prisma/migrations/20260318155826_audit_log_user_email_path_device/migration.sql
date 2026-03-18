-- AlterTable
ALTER TABLE "audit_logs" ADD COLUMN     "device_fingerprint" TEXT,
ADD COLUMN     "path" TEXT,
ADD COLUMN     "user_email" TEXT;

-- CreateIndex
CREATE INDEX "audit_logs_user_email_idx" ON "audit_logs"("user_email");

-- CreateIndex
CREATE INDEX "audit_logs_path_idx" ON "audit_logs"("path");
