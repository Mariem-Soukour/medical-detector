/*
  Warnings:

  - Made the column `dosage` on table `Treatment` required. This step will fail if there are existing NULL values in that column.
  - Made the column `frequency` on table `Treatment` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Treatment" ALTER COLUMN "dosage" SET NOT NULL,
ALTER COLUMN "frequency" SET NOT NULL;
