import { ApiProperty } from '@nestjs/swagger';

export class PluviaResultadoDto {
  @ApiProperty({
    description: 'Unique identifier for the result',
    example: 915323
  })
  id: number;

  @ApiProperty({
    description: 'Name of the result',
    example: 'VNA'
  })
  nome: string;

  @ApiProperty({
    description: 'Whether the result has been processed',
    example: false,
    required: false
  })
  processado?: boolean;

  @ApiProperty({
    description: 'Date when the result was processed',
    example: null,
    required: false
  })
  dataProcessamento?: Date;
}