import { IsEmail, IsString, IsEnum, IsOptional, ValidateIf, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role, Gender } from '@prisma/client';

export class CreateUserDto {
  @ApiProperty({ example: 'user@example.com', description: 'Adresse email unique' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'StrongPass123@', description: 'Mot de passe (min 6 caractères)' })
  @IsString()
  password: string;

  @ApiProperty({ enum: Role, example: Role.PATIENT, description: 'Rôle de l\'utilisateur' })
  @IsEnum(Role)
  role: Role;

  @ApiProperty({ example: 'Jean', description: 'Prénom' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Dupont', description: 'Nom' })
  @IsString()
  lastName: string;

  @ApiProperty({ example: '0123456789', required: false, description: 'Numéro de téléphone' })
  @IsString()
  @IsOptional()
  phone?: string;

  // Champs de profil standard
  @ApiProperty({ required: false, example: '1990-01-01', description: 'Date de naissance' })
  @IsDateString()
  @IsOptional()
  dateOfBirth?: string;

  @ApiProperty({ required: false, example: 'Tunis', description: 'Adresse' })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ enum: Gender, required: false, example: Gender.MALE, description: 'Genre' })
  @IsEnum(Gender)
  @IsOptional()
  gender?: Gender;

  @ApiProperty({ example: 'Cardiologie', required: false, description: 'Spécialité (pour médecin)' })
  @IsString()
  @IsOptional()
  specialty?: string;

  @ApiProperty({
    example: 'cmmyzk0xs000793lqk6ajsvnx',
    description: 'ID du médecin (obligatoire si rôle = SECRETARY)',
    required: false,
  })
  @ValidateIf(o => o.role === Role.SECRETARY)
  @IsString({ message: 'doctorId est requis pour une secrétaire' })
  doctorId?: string;

  @ApiProperty({
    example: 'LIC123456',
    description: 'Numéro de licence (obligatoire si rôle = DOCTOR)',
    required: false,
  })
  @ValidateIf(o => o.role === Role.DOCTOR)
  @IsString({ message: 'licenseNumber est requis pour un médecin' })
  licenseNumber?: string;

  @ApiProperty({
    example: 'CLINIC001',
    description: 'Code de clinique (obligatoire si rôle = SECRETARY)',
    required: false,
  })
  @ValidateIf(o => o.role === Role.SECRETARY)
  @IsString({ message: 'clinicCode est requis pour une secrétaire' })
  clinicCode?: string;

  // Nouveaux champs étendus
  @ApiProperty({ required: false, example: 'Tunisie', description: 'Origine géographique' })
  @IsString()
  @IsOptional()
  origin?: string;

  @ApiProperty({ required: false, example: 'Marié(e)', description: 'État civil' })
  @IsString()
  @IsOptional()
  maritalStatus?: string;

  @ApiProperty({ required: false, example: 'Ingénieur', description: 'Profession' })
  @IsString()
  @IsOptional()
  occupation?: string;

  @ApiProperty({ required: false, example: 'Sédentaire', description: 'Activité physique' })
  @IsString()
  @IsOptional()
  activity?: string;

  @ApiProperty({ required: false, example: 'Occasionnel', description: 'Consommation d\'alcool' })
  @IsString()
  @IsOptional()
  alcohol?: string;

  @ApiProperty({ required: false, example: 'Non', description: 'Fumeur (Oui/Non/Occasionnel)' })
  @IsString()
  @IsOptional()
  smoker?: string;
}