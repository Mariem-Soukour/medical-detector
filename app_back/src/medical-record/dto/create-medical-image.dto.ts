import { IsString, IsOptional } from 'class-validator';

export class CreateMedicalImageDto {
  @IsString()
  url: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  uploadedBy: string; // userId de l'uploader
}