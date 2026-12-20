import { IsString, IsOptional, IsNumber, Min, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePrescriptionDto {
  @ApiProperty({ example: 'cmo1cs3ai0003d0bb97swq0vr', description: 'ID du patient (CUID)' })
  @IsString() // Changé de @IsUUID à @IsString
  patientId: string;

  @ApiProperty({ example: 'Amlodipine' })
  @IsString()
  medication: string;

  @ApiProperty({ example: '5mg' })
  @IsString()
  dosage: string;

  @ApiProperty({ example: '1 fois par jour', required: false })
  @IsString()
  @IsOptional()
  frequency?: string;

  @ApiProperty({ example: 30, description: 'Durée du traitement en jours' })
  @IsNumber()
  @Min(1)
  duration: number;

  @ApiProperty({ example: 'Prendre le matin à jeun', required: false })
  @IsString()
  @IsOptional()
  instructions?: string;

  @ApiProperty({ example: false, description: 'Visibilité pour le patient', required: false })
  @IsBoolean()
  @IsOptional()
  isVisibleToPatient?: boolean;
}