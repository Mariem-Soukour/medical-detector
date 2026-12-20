import { IsString, IsDateString, IsBoolean, IsOptional } from 'class-validator';

export class CreateDiseaseDto {
  @IsString()
  name: string;

  @IsDateString()
  @IsOptional()
  diagnosedAt?: string;

  @IsBoolean()
  @IsOptional()
  isChronic?: boolean;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  isVisibleToPatient?: boolean;
}