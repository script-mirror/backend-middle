import { ApiProperty } from '@nestjs/swagger';
import { IsDate, IsEnum, IsNotEmpty, IsString, IsBoolean, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class ValorBaseDto {
  @IsNotEmpty()
  @ApiProperty()
  valor: number;

  @IsNotEmpty()
  @ApiProperty()
  dataReferente: Date;
}

class AgrupamentoTypeDto {
  @IsString()
  @ApiProperty()
  valorAgrupamento: string;

  @IsString()
  @ApiProperty()
  tipo: string;
}

class MapaContentDto {
  @ValidateNested({ each: true })
  @Type(() => ValorBaseDto)
  @ApiProperty({ type: [ValorBaseDto] })
  valoresMapa: ValorBaseDto[];

  @ValidateNested()
  @Type(() => AgrupamentoTypeDto)
  @ApiProperty()
  agrupamento: AgrupamentoTypeDto;
}

class DataContentDto {
  @IsString()
  @ApiProperty()
  measuringUnit: string;

  @ValidateNested({ each: true })
  @Type(() => MapaContentDto)
  @ApiProperty({ type: [MapaContentDto] })
  dataContent: MapaContentDto[];
}

export class CreateMapDto {
  @IsNotEmpty()
  @ApiProperty()
  dataRodada: Date;

  @IsNotEmpty()
  @ApiProperty()
  dataFinal: Date;

  @IsString()
  @ApiProperty()
  mapName: string;

  @IsEnum(['chuva', 'vazao', 'ENA'])
  @ApiProperty({ enum: ['chuva', 'vazao', 'ENA'] })
  mapType: string;

  @IsString()
  @ApiProperty()
  grupo: string;

  @IsString()
  @ApiProperty()
  rodada: string;

  @IsBoolean()
  @ApiProperty()
  viez: boolean;

  @IsString()
  @ApiProperty()
  membro: string;

  @IsString()
  @ApiProperty()
  color: string;

  @ValidateNested({ each: true })
  @Type(() => DataContentDto)
  @ApiProperty({ type: [DataContentDto] })
  data: DataContentDto[];
}