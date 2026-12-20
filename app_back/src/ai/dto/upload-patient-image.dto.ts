import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UploadPatientImageDto {
  @ApiProperty({ example: 'cmo1cs3ai0003d0bb97swq0vr' })
  @IsString()
  patientId: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;
}