/*
  Warnings:

  - You are about to drop the column `result` on the `AiAnalysis` table. All the data in the column will be lost.
  - You are about to drop the column `aiResult` on the `File` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[fileId]` on the table `AiAnalysis` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `fileId` to the `AiAnalysis` table without a default value. This is not possible if the table is not empty.
  - Added the required column `isDiabetic` to the `AiAnalysis` table without a default value. This is not possible if the table is not empty.
  - Added the required column `severity` to the `AiAnalysis` table without a default value. This is not possible if the table is not empty.
  - Made the column `confidence` on table `AiAnalysis` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `uploadedBy` to the `File` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "FileStatus" AS ENUM ('PENDING', 'ANALYZED');

-- CreateEnum
CREATE TYPE "UploadSource" AS ENUM ('PATIENT', 'DOCTOR');

-- AlterTable
ALTER TABLE "AiAnalysis" DROP COLUMN "result",
ADD COLUMN     "fileId" TEXT NOT NULL,
ADD COLUMN     "isDiabetic" BOOLEAN NOT NULL,
ADD COLUMN     "severity" INTEGER NOT NULL,
ALTER COLUMN "confidence" SET NOT NULL;

-- AlterTable
ALTER TABLE "File" DROP COLUMN "aiResult",
ADD COLUMN     "status" "FileStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "uploadedBy" "UploadSource" NOT NULL;

-- CreateTable
CREATE TABLE "ChatMessage" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "response" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ChatMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ChatMessage_userId_idx" ON "ChatMessage"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "AiAnalysis_fileId_key" ON "AiAnalysis"("fileId");

-- CreateIndex
CREATE INDEX "AiAnalysis_patientId_idx" ON "AiAnalysis"("patientId");

-- CreateIndex
CREATE INDEX "AiAnalysis_doctorId_idx" ON "AiAnalysis"("doctorId");

-- AddForeignKey
ALTER TABLE "AiAnalysis" ADD CONSTRAINT "AiAnalysis_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "File"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChatMessage" ADD CONSTRAINT "ChatMessage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
