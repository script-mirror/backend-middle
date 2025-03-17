import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsBoolean,
  ValidateNested,
  IsNumber,
  IsDate,
  IsArray,
  IsOptional,
} from 'class-validator';

export class ValorBaseDto {
  @IsNumber()
  @ApiProperty()
  valor: number;

  @IsDate()
  @Type(() => Date)
  @ApiProperty()
  dataReferente: Date;

  @IsString()
  @ApiProperty()
  valorAgrupamento: string;
}

export class MapaContentDto {
  @ValidateNested()
  @Type(() => ValorBaseDto)
  @ApiProperty({ type: [ValorBaseDto] })
  valoresMapa: ValorBaseDto[];

  @IsString()
  @IsEnum(['subbacia','bacia', 'submercado', 'ree'])
  @ApiProperty({ enum: ['subbacia', 'bacia', 'submercado', 'ree'] })
  agrupamento: string;
}

export class CreateMapDto {
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @ApiProperty()
  dataRodada: Date;

  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @ApiProperty()
  dataFinal: Date;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false })
  mapName?: string;

  @IsEnum(['chuva', 'vazao', 'ena'])
  @ApiProperty({ enum: ['chuva', 'vazao', 'ena'] })
  mapType: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false })
  idType?: string;

  @IsString()
  @ApiProperty()
  modelo: string;

  @IsString()
  @IsOptional()
  @ApiProperty()
  priority?: string;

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
  @IsOptional()
  @ApiProperty({ required: false })
  color?: string;

  @IsString()
  @ApiProperty()
  measuringUnit: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false })
  propagationBase?: string;

  @IsString()
  @IsOptional()
  @ApiProperty()
  generationProcess: string;

  @ValidateNested({ each: true })
  @Type(() => MapaContentDto)
  @ApiProperty({ type: [MapaContentDto] })
  data: MapaContentDto[];
}
