import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsDateString, IsOptional, IsBoolean, IsNotEmpty } from 'class-validator';

export class CreateTreatmentDto {
  @ApiProperty({ description: 'ID du dossier médical' })
  @IsString()
  @IsNotEmpty()
  medicalRecordId: string;

  @ApiProperty({ description: 'Nom du médicament' })
  @IsString()
  @IsNotEmpty()
  medication: string;

  @ApiProperty({ description: 'Dosage (ex: 500mg)' })
  @IsString()
  @IsNotEmpty()
  dosage: string;

  @ApiProperty({ description: 'Fréquence (ex: 2 fois par jour)' })
  @IsString()
  @IsNotEmpty()
  frequency: string;

  @ApiPropertyOptional({ description: 'Description / notes' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Date de début' })
  @IsDateString()
  @IsNotEmpty()
  startDate: string;

  @ApiPropertyOptional({ description: 'Date de fin' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Visible par le patient', default: true })
  @IsOptional()
  @IsBoolean()
  isVisibleToPatient?: boolean;
}