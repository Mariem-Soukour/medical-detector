import { IsEmail, IsString, IsOptional, IsNotEmpty, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePatientDto {
  @ApiProperty({ example: 'patient@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Password123@' })
  @IsString()
  @IsNotEmpty()
  password: string;

  @ApiProperty({ example: 'Ahmed' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Ben Ali' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: '22123456' })
  @IsString()
  phone: string;

  // ✅ Nouveaux champs ajoutés
  @ApiProperty({ example: '1990-01-01', required: false })
  @IsDateString()
  @IsOptional()
  dateOfBirth?: string;

  @ApiProperty({ example: 'Tunis', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ example: 'MALE', required: false })
  @IsString()
  @IsOptional()
  gender?: string;

  @ApiProperty({ example: 'cm...', description: 'ID du médecin à assigner', required: false })
  @IsString()
  @IsOptional()
  doctorId?: string;
}