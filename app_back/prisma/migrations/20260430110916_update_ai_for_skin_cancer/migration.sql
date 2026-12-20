/*
  Warnings:

  - You are about to drop the column `isDiabetic` on the `AiAnalysis` table. All the data in the column will be lost.
  - You are about to drop the column `severity` on the `AiAnalysis` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "AiAnalysis" DROP COLUMN "isDiabetic",
DROP COLUMN "severity",
ADD COLUMN     "cancerType" TEXT,
ADD COLUMN     "hasSkinCancer" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "llmDiagnosis" TEXT;
