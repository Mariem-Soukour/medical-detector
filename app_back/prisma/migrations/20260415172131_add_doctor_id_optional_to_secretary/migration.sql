-- AlterTable
ALTER TABLE "Secretary" ADD COLUMN     "doctorId" TEXT;

-- AddForeignKey
ALTER TABLE "Secretary" ADD CONSTRAINT "Secretary_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "Doctor"("id") ON DELETE SET NULL ON UPDATE CASCADE;
