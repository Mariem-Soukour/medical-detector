import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AnalyzeImageDto {
  @ApiProperty({ example: 'cmo1cs3ai0003d0bb97swq0vr', description: 'ID du patient' })
  @IsString()
  patientId: string;

  @ApiProperty({ example: 'file_cuid_xyz', description: 'ID du fichier image précédemment téléversé' })
  @IsString()
  imageId: string;

  @ApiProperty({ example: 'bras droit', description: 'Localisation de la lésion', required: false })
  @IsString()
  @IsOptional()
  lesionLocation?: string;
}