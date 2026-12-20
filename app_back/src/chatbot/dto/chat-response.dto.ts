import { ApiProperty } from '@nestjs/swagger';

export class ChatResponseDto {
  @ApiProperty({ example: 'Le diabète est une maladie chronique...' })
  response: string;

  @ApiProperty({ example: 'LOCAL', required: false })
  intent?: string;

  @ApiProperty({ example: 0.95, required: false })
  confidence?: number;

  @ApiProperty({ required: false })
  data?: any;
}