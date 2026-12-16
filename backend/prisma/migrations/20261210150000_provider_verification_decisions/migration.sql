ALTER TABLE "OrganizerProfile"
ADD COLUMN IF NOT EXISTS "verifiedAt" TIMESTAMP(3),
ADD COLUMN IF NOT EXISTS "rejectionReason" TEXT;

UPDATE "OrganizerProfile"
SET "verifiedAt" = "updatedAt"
WHERE "verificationStatus" = 'VERIFIED'
  AND "verifiedAt" IS NULL;
