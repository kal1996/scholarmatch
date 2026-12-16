CREATE TYPE "TranscriptFileType" AS ENUM ('IMAGE', 'PDF');

ALTER TABLE "StudentProfile"
ADD COLUMN "cvValidationNotes" TEXT,
ADD COLUMN "transcriptUrl" TEXT,
ADD COLUMN "transcriptStorageKey" TEXT,
ADD COLUMN "transcriptFileName" TEXT,
ADD COLUMN "transcriptMimeType" TEXT,
ADD COLUMN "transcriptFileType" "TranscriptFileType",
ADD COLUMN "isTranscriptValidated" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "gpaMatchedInTranscript" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "transcriptValidationNotes" TEXT,
ADD COLUMN "preferredCountries" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "profileCompletion" INTEGER NOT NULL DEFAULT 0;
