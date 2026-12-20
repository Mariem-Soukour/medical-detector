import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, IsEnum, IsOptional, ValidateIf } from 'class-validator';
import { Role } from '@prisma/client';

export class SignUpDto {
  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ enum: Role })
  @IsEnum(Role)
  role: Role;

  @ApiProperty()
  @IsString()
  firstName: string;

  @ApiProperty()
  @IsString()
  lastName: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  specialty?: string;

  @ValidateIf(o => o.role === Role.SECRETARY)
  @IsString()
  doctorId?: string;

  // ✅ Utilise licenseCode (cohérent avec le frontend)
  @ValidateIf(o => o.role === Role.DOCTOR)
  @IsString()
  licenseCode?: string;

  @ValidateIf(o => o.role === Role.SECRETARY)
  @IsString()
  clinicCode?: string;

  @ValidateIf(o => o.role === Role.ADMIN)
  @IsString()
  adminSecret?: string;
}