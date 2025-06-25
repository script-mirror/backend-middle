import { ApiProperty } from '@nestjs/swagger';

export class ProcessarResultadoResponseDto {
  @ApiProperty({
    description: 'Whether the processing was successful',
    example: true
  })
  success: boolean;

  @ApiProperty({
    description: 'Number of results processed',
    example: 5
  })
  processados: number;

  @ApiProperty({
    description: 'Total number of results',
    example: 5
  })
  total: number;

  @ApiProperty({
    description: 'Processing status message',
    example: 'Processamento concluído. 5 de 5 resultados processados.'
  })
  mensagem: string;
}