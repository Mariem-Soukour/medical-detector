import { IsDateString, IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAppointmentDto {
  @ApiProperty({ example: 'cm...', description: 'ID du patient' })
  @IsString()
  patientId: string;

  @ApiProperty({ example: 'cm...', description: 'ID du médecin' })
  @IsString()
  doctorId: string;

  @ApiProperty({ example: '2026-05-20T14:30:00.000Z' })
  @IsDateString()
  date: string;

  @ApiProperty({ example: 'Consultation de routine', required: false })
  @IsString()
  @IsOptional()
  reason?: string;
}