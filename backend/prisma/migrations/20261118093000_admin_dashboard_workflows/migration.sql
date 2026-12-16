-- Add account and moderation states used by the administrator workspace.
ALTER TYPE "UserRole" ADD VALUE 'RECOMMENDER';
CREATE TYPE "ProviderVerificationStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');
CREATE TYPE "ScholarshipPublicationStatus" AS ENUM ('DRAFT', 'PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE "ComplaintStatus" AS ENUM ('OPEN', 'IN_REVIEW', 'RESOLVED', 'DISMISSED');
CREATE TYPE "ComplaintTargetType" AS ENUM ('USER', 'SCHOLARSHIP', 'APPLICATION', 'OTHER');

ALTER TABLE "User" ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "OrganizerProfile" ADD COLUMN "verificationStatus" "ProviderVerificationStatus" NOT NULL DEFAULT 'PENDING';
ALTER TABLE "Scholarship" ADD COLUMN "publicationStatus" "ScholarshipPublicationStatus" NOT NULL DEFAULT 'APPROVED';
ALTER TABLE "Scholarship" ADD COLUMN "categoryId" INTEGER;

CREATE TABLE "ScholarshipCategory" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ScholarshipCategory_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Complaint" (
    "id" SERIAL NOT NULL,
    "reporterId" INTEGER,
    "targetType" "ComplaintTargetType" NOT NULL DEFAULT 'OTHER',
    "targetId" INTEGER,
    "subject" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" "ComplaintStatus" NOT NULL DEFAULT 'OPEN',
    "adminNote" TEXT,
    "handledById" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Complaint_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AdminActivity" (
    "id" SERIAL NOT NULL,
    "actorId" INTEGER,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" INTEGER,
    "details" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AdminActivity_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SystemSetting" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedById" INTEGER,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "SystemSetting_pkey" PRIMARY KEY ("key")
);

CREATE UNIQUE INDEX "ScholarshipCategory_name_key" ON "ScholarshipCategory"("name");
CREATE UNIQUE INDEX "ScholarshipCategory_slug_key" ON "ScholarshipCategory"("slug");
CREATE INDEX "Scholarship_publicationStatus_idx" ON "Scholarship"("publicationStatus");
CREATE INDEX "Scholarship_categoryId_idx" ON "Scholarship"("categoryId");
CREATE INDEX "Complaint_status_idx" ON "Complaint"("status");
CREATE INDEX "Complaint_reporterId_idx" ON "Complaint"("reporterId");
CREATE INDEX "AdminActivity_actorId_idx" ON "AdminActivity"("actorId");
CREATE INDEX "AdminActivity_createdAt_idx" ON "AdminActivity"("createdAt");

ALTER TABLE "Scholarship" ADD CONSTRAINT "Scholarship_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "ScholarshipCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Complaint" ADD CONSTRAINT "Complaint_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Complaint" ADD CONSTRAINT "Complaint_handledById_fkey" FOREIGN KEY ("handledById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "AdminActivity" ADD CONSTRAINT "AdminActivity_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "SystemSetting" ADD CONSTRAINT "SystemSetting_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
