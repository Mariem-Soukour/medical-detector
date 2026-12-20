import { IsString, IsDateString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateVisitDto {
  @ApiProperty({ example: 'cmo1cs3ai0003d0bb97swq0vr', description: 'ID du patient' })
  @IsString()
  patientId: string;

  @ApiProperty({ example: 'cmnzzp3ng0009115cttk1loxk', description: 'ID du médecin' })
  @IsString()
  doctorId: string;

  @ApiProperty({ example: '2026-05-20T09:30:00.000Z', description: 'Date de la visite (ISO 8601)' })
  @IsDateString()
  date: string;

  @ApiProperty({ example: 'cmo... (optionnel)', description: 'ID du rendez-vous associé', required: false })
  @IsString()
  @IsOptional()
  appointmentId?: string;

  @ApiProperty({ example: 'Grippe saisonnière', required: false })
  @IsString()
  @IsOptional()
  diagnosis?: string;

  @ApiProperty({ example: 'Repos, paracétamol', required: false })
  @IsString()
  @IsOptional()
  treatment?: string;

  @ApiProperty({ example: 'Revoir si fièvre persiste', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}