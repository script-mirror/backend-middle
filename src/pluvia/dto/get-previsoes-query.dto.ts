import { ApiProperty } from '@nestjs/swagger';

export class GetPrevisoesQueryDto {
  @ApiProperty({
    description: 'Forecast date in DD/MM/YYYY format',
    example: '24/12/2020',
    required: true
  })
  dataPrevisao: string;
}