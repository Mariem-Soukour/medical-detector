-- AlterTable
ALTER TABLE "MedicalRecord" ADD COLUMN     "familyHistory" TEXT;

-- AlterTable
ALTER TABLE "Profile" ADD COLUMN     "activity" TEXT,
ADD COLUMN     "alcohol" TEXT,
ADD COLUMN     "maritalStatus" TEXT,
ADD COLUMN     "occupation" TEXT,
ADD COLUMN     "origin" TEXT,
ADD COLUMN     "smoker" TEXT;
