import { PartialType } from '@nestjs/mapped-types';
import { CreatePatientDto } from './create-patient.dto';
import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdatePatientDto extends PartialType(CreatePatientDto) {
  @ApiProperty({ example: 'cmmyzk0xs000793lqk6ajsvnx', description: 'ID du médecin à assigner', required: false })
  @IsString() // ← Changé de @IsUUID à @IsString
  @IsOptional()
  doctorId?: string;
}