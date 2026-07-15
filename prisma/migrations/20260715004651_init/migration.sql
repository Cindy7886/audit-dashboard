-- CreateTable
CREATE TABLE "Staff" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Staff_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Engagement" (
    "id" TEXT NOT NULL,
    "clientName" TEXT NOT NULL,
    "yearEndDate" TIMESTAMP(3),
    "framework" TEXT NOT NULL,
    "engagementType" TEXT NOT NULL,
    "approxFee" DOUBLE PRECISION,
    "clearanceDeadline" TIMESTAMP(3),
    "planningMonth" TEXT,
    "staffAssigned" TEXT,
    "engagementLetterIssued" BOOLEAN NOT NULL DEFAULT false,
    "engagementLetterDate" TIMESTAMP(3),
    "staffSignOff" BOOLEAN NOT NULL DEFAULT false,
    "planningStartDate" TIMESTAMP(3),
    "partnerReviewDone" BOOLEAN NOT NULL DEFAULT false,
    "partnerReviewDate" TIMESTAMP(3),
    "auditReportDate" TIMESTAMP(3),
    "managementLetterSent" BOOLEAN NOT NULL DEFAULT false,
    "managementLetterDate" TIMESTAMP(3),
    "aaFileStatus" TEXT NOT NULL DEFAULT 'NOT_STARTED',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Engagement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Staff_name_key" ON "Staff"("name");
