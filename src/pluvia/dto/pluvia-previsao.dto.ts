import { ApiProperty } from '@nestjs/swagger';
import { PluviaResultadoDto } from './pluvia-resultado.dto';

export class PluviaPrevisaoDto {
  @ApiProperty({
    description: 'Unique identifier for the forecast',
    example: 334821
  })
  id: number;

  @ApiProperty({
    description: 'Forecast date (DD/MM/YYYY)',
    example: '24/12/2020'
  })
  dataPrevisao: string;

  @ApiProperty({
    description: 'Map type',
    example: 'Prec. Zero'
  })
  mapa: string;

  @ApiProperty({
    description: 'Model type',
    example: 'IA'
  })
  modelo: string;

  @ApiProperty({
    description: 'Forecast mode',
    example: 'Diario'
  })
  modo: string;

  @ApiProperty({
    description: 'Forecast year',
    example: 2020
  })
  ano: number;

  @ApiProperty({
    description: 'Forecast name',
    example: 'PrecZero_10-Preliminar-IA'
  })
  nome: string;

  @ApiProperty({
    description: 'Forecast bias',
    example: 'original'
  })
  vies: string;

  @ApiProperty({
    description: 'Forecast round',
    example: 'preliminar'
  })
  rodada: string;

  @ApiProperty({
    description: 'Forecast member',
    example: ''
  })
  membro: string;

  @ApiProperty({
    description: 'Results list',
    type: [PluviaResultadoDto]
  })
  resultados: PluviaResultadoDto[];
}