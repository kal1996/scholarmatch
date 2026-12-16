ALTER TYPE "ApplicationStatus" ADD VALUE 'SHORTLISTED';

ALTER TABLE "StudentProfile"
ADD COLUMN "cvUrl" TEXT,
ADD COLUMN "cvStorageKey" TEXT,
ADD COLUMN "cvFileName" TEXT,
ADD COLUMN "cvMimeType" TEXT,
ADD COLUMN "isCvValidated" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "fieldOfStudy" TEXT;

ALTER TABLE "Application"
ADD COLUMN "providerFeedback" TEXT;
