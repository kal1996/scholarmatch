CREATE TYPE "RecommendationRequestStatus" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED', 'SUBMITTED');

CREATE TABLE "RecommendationRequest" (
    "id" SERIAL NOT NULL,
    "studentId" INTEGER NOT NULL,
    "recommenderId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "details" TEXT NOT NULL,
    "deadline" TIMESTAMP(3) NOT NULL,
    "status" "RecommendationRequestStatus" NOT NULL DEFAULT 'PENDING',
    "responseMessage" TEXT,
    "letterText" TEXT,
    "letterFilePath" TEXT,
    "letterFileName" TEXT,
    "submittedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "RecommendationRequest_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "RecommendationRequest_studentId_idx" ON "RecommendationRequest"("studentId");
CREATE INDEX "RecommendationRequest_recommenderId_idx" ON "RecommendationRequest"("recommenderId");
CREATE INDEX "RecommendationRequest_status_idx" ON "RecommendationRequest"("status");

ALTER TABLE "RecommendationRequest" ADD CONSTRAINT "RecommendationRequest_studentId_fkey"
FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "RecommendationRequest" ADD CONSTRAINT "RecommendationRequest_recommenderId_fkey"
FOREIGN KEY ("recommenderId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
