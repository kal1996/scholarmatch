CREATE TYPE "FundingType" AS ENUM ('FULL_TUITION', 'PARTIAL', 'STIPEND_INCLUDED');

ALTER TABLE "Scholarship"
ADD COLUMN "fundingType" "FundingType";

ALTER TABLE "OrganizerProfile"
ADD COLUMN "verificationDocStorageKey" TEXT,
ADD COLUMN "verificationDocFileName" TEXT,
ADD COLUMN "verificationDocMimeType" TEXT;
