import { IsBoolean, IsString, IsOptional } from 'class-validator';

export class AppointmentResponseDto {
  @IsBoolean()
  accepted: boolean;

  @IsString()
  @IsOptional()
  message?: string;

  @IsString()
  @IsOptional()
  alternativeDate?: string;
}