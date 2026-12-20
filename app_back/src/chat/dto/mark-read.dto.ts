import { IsArray, IsString } from 'class-validator';

export class MarkReadDto {
  @IsArray()
  messageIds: string[];
}