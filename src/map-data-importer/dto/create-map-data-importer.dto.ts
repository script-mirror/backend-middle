import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class MapData {
  @IsOptional()
  @ApiProperty({ type: 'string', format: 'date-time' })
  datetime?: Date;

  @IsOptional()
  @ApiProperty()
  submercado?: string;

  @IsOptional()
  @IsNumber()
  @ApiProperty()
  valor?: number;

  @IsOptional()
  @ApiProperty()
  measuringUnit?: string;
}

export class CreateMapDataImporterDto {
  @IsOptional()
  @IsString()
  @ApiProperty()
  map_name?: string;

  @IsOptional()
  @IsString()
  @ApiProperty()
  ree?: string;

  @IsOptional()
  @IsString()
  @ApiProperty()
  modelo?: string;

  @IsOptional()
  @IsString()
  @ApiProperty()
  grupo?: string;

  @IsOptional()
  @IsString()
  @ApiProperty()
  rodada?: string;

  @IsOptional()
  @IsString()
  @ApiProperty()
  viez?: string;

  @IsOptional()
  @IsString()
  @ApiProperty()
  ano_merge?: string;

  @IsOptional()
  @IsString()
  @ApiProperty()
  analise_agrupamento?: string;

  @IsOptional()
  @IsString()
  @ApiProperty()
  membro?: string;

  @ApiProperty({ type: [MapData] })
  data: MapData[];
}
