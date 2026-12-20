import { IsArray, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class MarkReadDto {
  @ApiProperty({
    type: [String],
    example: ['cuid-notif-1', 'cuid-notif-2'],
    description: 'Liste des IDs des notifications à marquer comme lues',
  })
  @IsArray()
  @IsString({ each: true })   // ← Changé de @IsUUID à @IsString
  notificationIds: string[];
}