import { IsString, IsDateString, IsOptional, IsBoolean } from 'class-validator';

export class CreateAnalysisDto {
  @IsString()
  type: string;

  @IsString()
  @IsOptional()
  result?: string;

  @IsString()
  @IsOptional()
  fileUrl?: string;

  @IsDateString()
  @IsOptional()
  date?: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsBoolean()
  @IsOptional()
  isVisibleToPatient?: boolean;
}