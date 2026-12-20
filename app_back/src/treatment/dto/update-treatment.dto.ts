import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsDateString, IsOptional, IsBoolean } from 'class-validator';

export class UpdateTreatmentDto {
  @ApiPropertyOptional({ description: 'Nom du médicament' })
  @IsOptional()
  @IsString()
  medication?: string;

  @ApiPropertyOptional({ description: 'Dosage (ex: 500mg)' })
  @IsOptional()
  @IsString()
  dosage?: string;

  @ApiPropertyOptional({ description: 'Fréquence (ex: 2 fois par jour)' })
  @IsOptional()
  @IsString()
  frequency?: string;

  @ApiPropertyOptional({ description: 'Description / notes' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Date de début' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'Date de fin' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Visible par le patient' })
  @IsOptional()
  @IsBoolean()
  isVisibleToPatient?: boolean;
}