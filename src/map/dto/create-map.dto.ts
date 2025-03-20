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
  @IsEnum(['subbacia', 'bacia', 'submercado', 'ree'])
  @ApiProperty({ enum: ['subbacia', 'bacia', 'submercado', 'ree'] })
  agrupamento: string;
}

// Define the enum for modelo values
export enum ModeloEnum {
  ACOMPH = 'ACOMPH',
  CHUVA_GPM = 'CHUVA-GPM',
  ECMWF = 'ECMWF',
  ECMWF_AIFS = 'ECMWF-AIFS',
  ECMWF_ENS = 'ECMWF-ENS',
  ECMWF_EST = 'ECMWF-EST',
  ETA = 'ETA',
  ETA40 = 'ETA40',
  GEFS = 'GEFS',
  GEFS_EST = 'GEFS-EST',
  GFS = 'GFS',
  PCONJUNTO = 'PCONJUNTO',
  PCONJUNTO2 = 'PCONJUNTO2',
  PMEDIA = 'PMEDIA',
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

  @IsEnum(ModeloEnum)
  @ApiProperty({
    enum: ModeloEnum,
    description:
      'Model type. Only accepts base model names without suffixes like "ons", "remvies" or "RZ"',
  })
  modelo: ModeloEnum;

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
