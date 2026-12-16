ALTER TABLE "RecommendationRequest"
ADD COLUMN "scholarshipId" INTEGER;

CREATE INDEX "RecommendationRequest_scholarshipId_idx"
ON "RecommendationRequest"("scholarshipId");

ALTER TABLE "RecommendationRequest"
ADD CONSTRAINT "RecommendationRequest_scholarshipId_fkey"
FOREIGN KEY ("scholarshipId") REFERENCES "Scholarship"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "RecommendationLetter" (
    "id" SERIAL NOT NULL,
    "requestId" INTEGER NOT NULL,
    "recommenderId" INTEGER NOT NULL,
    "studentId" INTEGER NOT NULL,
    "scholarshipId" INTEGER,
    "letterContent" TEXT NOT NULL,
    "pdfUrl" TEXT,
    "fileName" TEXT,
    "rating" INTEGER DEFAULT 5,
    "strengths" TEXT,
    "isConfidential" BOOLEAN NOT NULL DEFAULT true,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RecommendationLetter_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "RecommendationLetter_requestId_key"
ON "RecommendationLetter"("requestId");

CREATE INDEX "RecommendationLetter_recommenderId_idx"
ON "RecommendationLetter"("recommenderId");

CREATE INDEX "RecommendationLetter_studentId_idx"
ON "RecommendationLetter"("studentId");

CREATE INDEX "RecommendationLetter_scholarshipId_idx"
ON "RecommendationLetter"("scholarshipId");

ALTER TABLE "RecommendationLetter"
ADD CONSTRAINT "RecommendationLetter_requestId_fkey"
FOREIGN KEY ("requestId") REFERENCES "RecommendationRequest"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "RecommendationLetter"
ADD CONSTRAINT "RecommendationLetter_recommenderId_fkey"
FOREIGN KEY ("recommenderId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "RecommendationLetter"
ADD CONSTRAINT "RecommendationLetter_studentId_fkey"
FOREIGN KEY ("studentId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "RecommendationLetter"
ADD CONSTRAINT "RecommendationLetter_scholarshipId_fkey"
FOREIGN KEY ("scholarshipId") REFERENCES "Scholarship"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
