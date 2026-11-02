/*
  Warnings:

  - You are about to drop the column `matchScore` on the `Recommendation` table. All the data in the column will be lost.
  - You are about to drop the column `reasons` on the `Recommendation` table. All the data in the column will be lost.
  - Added the required column `score` to the `Recommendation` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Recommendation_userId_matchScore_idx";

-- DropIndex
DROP INDEX "Scholarship_fieldOfStudy_idx";

-- AlterTable
ALTER TABLE "Recommendation" DROP COLUMN "matchScore",
DROP COLUMN "reasons",
ADD COLUMN     "score" DOUBLE PRECISION NOT NULL;

-- AlterTable
ALTER TABLE "Scholarship" ADD COLUMN     "organizerId" INTEGER;

-- CreateTable
CREATE TABLE "OrganizerProfile" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "organizationName" TEXT NOT NULL,
    "country" TEXT,
    "description" TEXT,
    "website" TEXT,
    "contactEmail" TEXT,
    "phone" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OrganizerProfile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "OrganizerProfile_userId_key" ON "OrganizerProfile"("userId");

-- CreateIndex
CREATE INDEX "Application_status_idx" ON "Application"("status");

-- CreateIndex
CREATE INDEX "Recommendation_userId_idx" ON "Recommendation"("userId");

-- CreateIndex
CREATE INDEX "Recommendation_scholarshipId_idx" ON "Recommendation"("scholarshipId");

-- CreateIndex
CREATE INDEX "Recommendation_score_idx" ON "Recommendation"("score");

-- CreateIndex
CREATE INDEX "SavedScholarship_userId_idx" ON "SavedScholarship"("userId");

-- CreateIndex
CREATE INDEX "SavedScholarship_scholarshipId_idx" ON "SavedScholarship"("scholarshipId");

-- CreateIndex
CREATE INDEX "Scholarship_organizerId_idx" ON "Scholarship"("organizerId");

-- CreateIndex
CREATE INDEX "Scholarship_isActive_idx" ON "Scholarship"("isActive");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- AddForeignKey
ALTER TABLE "OrganizerProfile" ADD CONSTRAINT "OrganizerProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Scholarship" ADD CONSTRAINT "Scholarship_organizerId_fkey" FOREIGN KEY ("organizerId") REFERENCES "OrganizerProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;
