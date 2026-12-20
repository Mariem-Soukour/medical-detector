import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class CancelAppointmentDto {
  @IsString()
  @IsNotEmpty()
  appointmentId: string;

  @IsString()
  @IsOptional()
  reason?: string;
}