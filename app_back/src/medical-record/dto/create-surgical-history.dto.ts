import { IsString, IsDateString, IsOptional } from 'class-validator';

export class CreateSurgicalHistoryDto {
  @IsString()
  procedure: string;

  @IsDateString()
  date: string;

  @IsString()
  @IsOptional()
  hospital?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}