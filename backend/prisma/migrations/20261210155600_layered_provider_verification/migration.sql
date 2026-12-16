ALTER TABLE "OrganizerProfile"
ADD COLUMN "licenseNumber" TEXT,
ADD COLUMN "isTrustedDomain" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "docMatchesOrgName" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "isVerified" BOOLEAN NOT NULL DEFAULT false;

UPDATE "OrganizerProfile"
SET "isVerified" = ("verificationStatus" = 'VERIFIED');

CREATE INDEX "OrganizerProfile_verificationStatus_isVerified_idx"
ON "OrganizerProfile"("verificationStatus", "isVerified");
