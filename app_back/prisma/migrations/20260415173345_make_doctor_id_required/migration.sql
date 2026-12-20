/*
  Warnings:

  - Made the column `doctorId` on table `Secretary` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "Secretary" DROP CONSTRAINT "Secretary_doctorId_fkey";

-- AlterTable
ALTER TABLE "Secretary" ALTER COLUMN "doctorId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "Secretary" ADD CONSTRAINT "Secretary_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "Doctor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
