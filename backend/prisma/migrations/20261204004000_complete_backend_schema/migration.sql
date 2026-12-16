ALTER TABLE "Application"
ADD COLUMN IF NOT EXISTS "decisionDate" TIMESTAMP(3),
ADD COLUMN IF NOT EXISTS "feedback" TEXT,
ADD COLUMN IF NOT EXISTS "gpa" DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS "statementOfPurpose" TEXT;

ALTER TABLE "OrganizerProfile"
ADD COLUMN IF NOT EXISTS "address" TEXT,
ADD COLUMN IF NOT EXISTS "contactPerson" TEXT,
ADD COLUMN IF NOT EXISTS "organizationType" TEXT,
ADD COLUMN IF NOT EXISTS "verificationDocUrl" TEXT;

ALTER TABLE "Scholarship"
ADD COLUMN IF NOT EXISTS "awardsAvailable" INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS "benefits" TEXT,
ADD COLUMN IF NOT EXISTS "requiredDocuments" TEXT[] DEFAULT ARRAY['ACADEMIC_TRANSCRIPT', 'CURRICULUM_VITAE']::TEXT[];

ALTER TABLE "Scholarship"
ALTER COLUMN "currency" SET DEFAULT 'USD';

ALTER TABLE "ScholarshipCategory"
ADD COLUMN IF NOT EXISTS "icon" TEXT DEFAULT 'academic-cap';

ALTER TABLE "SystemSetting"
ADD COLUMN IF NOT EXISTS "category" TEXT DEFAULT 'GENERAL',
ADD COLUMN IF NOT EXISTS "description" TEXT,
ADD COLUMN IF NOT EXISTS "isPublic" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS "Role" (
    "id" SERIAL NOT NULL,
    "name" "UserRole" NOT NULL,
    "displayName" TEXT NOT NULL,
    "description" TEXT,
    "permissions" TEXT[] NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Role_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Document" (
    "id" SERIAL NOT NULL,
    "studentId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "documentType" "DocumentType" NOT NULL DEFAULT 'OTHER',
    "fileUrl" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileSize" TEXT,
    "mimeType" TEXT,
    "status" "DocumentStatus" NOT NULL DEFAULT 'UPLOADED',
    "verificationNotes" TEXT,
    "verifiedById" INTEGER,
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Document_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Evaluation" (
    "id" SERIAL NOT NULL,
    "applicationId" INTEGER NOT NULL,
    "evaluatorId" INTEGER NOT NULL,
    "scoreAcademic" DOUBLE PRECISION,
    "scoreNeed" DOUBLE PRECISION,
    "scoreLeadership" DOUBLE PRECISION,
    "overallScore" DOUBLE PRECISION,
    "comments" TEXT,
    "recommendationStatus" TEXT,
    "evaluatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Evaluation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Report" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "reportType" TEXT NOT NULL,
    "generatedBy" INTEGER,
    "filters" TEXT,
    "dataSummary" TEXT,
    "fileUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Role_name_key" ON "Role"("name");
CREATE INDEX IF NOT EXISTS "Document_studentId_idx" ON "Document"("studentId");
CREATE INDEX IF NOT EXISTS "Document_status_idx" ON "Document"("status");
CREATE INDEX IF NOT EXISTS "Document_documentType_idx" ON "Document"("documentType");
CREATE INDEX IF NOT EXISTS "Evaluation_applicationId_idx" ON "Evaluation"("applicationId");
CREATE INDEX IF NOT EXISTS "Evaluation_evaluatorId_idx" ON "Evaluation"("evaluatorId");
CREATE INDEX IF NOT EXISTS "Report_generatedBy_idx" ON "Report"("generatedBy");
CREATE INDEX IF NOT EXISTS "Report_reportType_idx" ON "Report"("reportType");
CREATE INDEX IF NOT EXISTS "User_email_idx" ON "User"("email");

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Document_studentId_fkey') THEN
        ALTER TABLE "Document"
        ADD CONSTRAINT "Document_studentId_fkey"
        FOREIGN KEY ("studentId") REFERENCES "User"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Evaluation_applicationId_fkey') THEN
        ALTER TABLE "Evaluation"
        ADD CONSTRAINT "Evaluation_applicationId_fkey"
        FOREIGN KEY ("applicationId") REFERENCES "Application"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Evaluation_evaluatorId_fkey') THEN
        ALTER TABLE "Evaluation"
        ADD CONSTRAINT "Evaluation_evaluatorId_fkey"
        FOREIGN KEY ("evaluatorId") REFERENCES "User"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Report_generatedBy_fkey') THEN
        ALTER TABLE "Report"
        ADD CONSTRAINT "Report_generatedBy_fkey"
        FOREIGN KEY ("generatedBy") REFERENCES "User"("id")
        ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;
