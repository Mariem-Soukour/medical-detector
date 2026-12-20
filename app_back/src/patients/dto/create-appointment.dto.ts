import { IsDateString, IsString, IsOptional } from 'class-validator';

export class CreateAppointmentDto {
  @IsString()
  doctorId: string;

  @IsDateString()
  date: string;

  @IsString()
  @IsOptional()
  reason?: string;
}