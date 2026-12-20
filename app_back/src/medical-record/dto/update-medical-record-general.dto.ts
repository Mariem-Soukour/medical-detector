import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateMedicalRecordGeneralDto {
  @ApiProperty({ required: false, example: 'A+', description: 'Groupe sanguin' })
  @IsString()
  @IsOptional()
  bloodType?: string;

  @ApiProperty({ required: false, example: 'Pollen, Arachides', description: 'Allergies' })
  @IsString()
  @IsOptional()
  allergies?: string;

  @ApiProperty({ required: false, example: 'Diabète type 2', description: 'Maladies chroniques' })
  @IsString()
  @IsOptional()
  chronicDiseases?: string;

  @ApiProperty({ required: false, example: 'Appendicectomie (2010)', description: 'Antécédents chirurgicaux' })
  @IsString()
  @IsOptional()
  surgeries?: string;

  @ApiProperty({ required: false, example: 'Metformine 500mg', description: 'Traitements en cours' })
  @IsString()
  @IsOptional()
  currentMedications?: string;

  @ApiProperty({ required: false, example: 'Père diabétique, mère HTA', description: 'Antécédents familiaux' })
  @IsString()
  @IsOptional()
  familyHistory?: string;
}