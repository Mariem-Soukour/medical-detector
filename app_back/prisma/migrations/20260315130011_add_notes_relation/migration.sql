-- AlterTable
ALTER TABLE "MedicalRecord" ADD COLUMN     "allergies" TEXT,
ADD COLUMN     "bloodType" TEXT,
ADD COLUMN     "chronicDiseases" TEXT,
ADD COLUMN     "currentMedications" TEXT,
ADD COLUMN     "surgeries" TEXT;

-- AddForeignKey
ALTER TABLE "Note" ADD CONSTRAINT "Note_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
