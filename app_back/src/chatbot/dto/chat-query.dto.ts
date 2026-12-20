import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ChatQueryDto {
  @ApiProperty({ example: 'Quels sont les symptômes du diabète ?' })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiProperty({ required: false, description: 'ID utilisateur injecté automatiquement si connecté' })
  @IsString()
  @IsOptional()
  userId?: string;
}