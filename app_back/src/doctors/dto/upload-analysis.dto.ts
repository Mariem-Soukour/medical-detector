import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsISO8601, ValidateIf, IsBoolean } from 'class-validator';

export class UploadAnalysisDto {
  @ApiProperty({ type: 'string', format: 'binary', description: 'Fichier à téléverser' })
  file: any;

  @ApiProperty({ example: 'cmo1cs3ai0003d0bb97swq0vr', description: 'ID du patient' })
  @IsString()
  patientId: string;

  @ApiProperty({ example: 'Radiographie thoracique', description: 'Type d\'analyse' })
  @IsString()
  type: string;

  @ApiProperty({ example: 'Contrôle post-opératoire', required: false })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({
    required: false,
    description: 'Date de l\'analyse (format ISO 8601 recommandé : YYYY-MM-DD). Par défaut date du jour.',
    example: '2026-04-16',
  })
  @ValidateIf((o) => o.date !== undefined && o.date !== null && o.date !== '')
  @IsISO8601({ strict: false }, { message: 'date must be a valid ISO 8601 date string (e.g., 2026-04-16)' })
  @IsOptional()
  date?: string;

  @ApiProperty({ example: false, description: 'Visibilité pour le patient', required: false })
  @IsBoolean()
  @IsOptional()
  isVisibleToPatient?: boolean;
}