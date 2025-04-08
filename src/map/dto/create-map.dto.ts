import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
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
import { MapTypeEnum } from '../enums/map-type.enum';

/**
 * Sanitizes and trims a string value
 * @param value - The input string to sanitize
 * @returns The sanitized and trimmed string
 */
const sanitizeString = (value: string): string => {
  if (typeof value !== 'string') return value;
  // Remove any HTML tags and trim whitespace
  // This regex pattern removes all HTML tags by matching anything between < and >
  // The /<[^>]*>/g pattern breaks down as:
  // < - matches the opening angle bracket
  // [^>]* - matches any character that is not a closing angle bracket, zero or more times
  // > - matches the closing angle bracket
  // g - global flag to replace all occurrences, not just the first one
  // After removing HTML tags, trim() removes any leading or trailing whitespace
  return value.replace(/<[^>]*>/g, '').trim();
};

export class ValorBaseDto {
  @IsNumber()
  @ApiProperty()
  valor: number;

  @IsDate()
  @Type(() => Date)
  @ApiProperty()
  dataReferente: Date;

  @IsString()
  @Transform(({ value }) => sanitizeString(value))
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
  @Transform(({ value }) => sanitizeString(value))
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
  ECMWF_CLUST = 'ECMWF-CLUST',
  ETA = 'ETA',
  ETA40 = 'ETA40',
  GEFS = 'GEFS',
  GEFS_EST = 'GEFS-EST',
  GFS = 'GFS',
  PCONJUNTO = 'PCONJUNTO',
  PCONJUNTO2 = 'PCONJUNTO2',
  PMEDIA = 'PMEDIA',
}

export class RelatedMapDto {
  @IsString()
  @IsNotEmpty()
  @IsEnum(MapTypeEnum)
  @Transform(({ value }) => sanitizeString(value))
  @ApiProperty({ enum: MapTypeEnum, enumName: 'MapTypeEnum' })
  type: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  mapId: string;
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
  @Transform(({ value }) => (value ? sanitizeString(value) : undefined))
  @ApiProperty({ required: false })
  mapName?: string;

  @IsEnum(MapTypeEnum)
  @Transform(({ value }) => sanitizeString(value))
  @ApiProperty({ enum: MapTypeEnum, enumName: 'MapTypeEnum' })
  mapType: string;

  @IsString()
  @IsOptional()
  @Transform(({ value }) => (value ? sanitizeString(value) : undefined))
  @ApiProperty({ required: false })
  idType?: string;

  @IsEnum(ModeloEnum)
  @Transform(({ value }) => sanitizeString(value))
  @ApiProperty({
    enum: ModeloEnum,
    description:
      'Model type. Only accepts base model names without suffixes like "ons", "remvies" or "RZ"',
  })
  modelo: ModeloEnum;

  @IsString()
  @IsOptional()
  @Transform(({ value }) => (value ? sanitizeString(value) : undefined))
  @ApiProperty()
  priority?: string;

  @IsString()
  @Transform(({ value }) => sanitizeString(value))
  @ApiProperty()
  grupo: string;

  @IsString()
  @Transform(({ value }) => sanitizeString(value))
  @ApiProperty()
  rodada: string;

  @IsBoolean()
  @ApiProperty()
  viez: boolean;

  @IsString()
  @Transform(({ value }) => sanitizeString(value))
  @ApiProperty()
  membro: string;

  @IsString()
  @IsOptional()
  @Transform(({ value }) => (value ? sanitizeString(value) : undefined))
  @ApiProperty({ required: false })
  color?: string;

  @IsString()
  @Transform(({ value }) => sanitizeString(value))
  @ApiProperty()
  measuringUnit: string;

  @IsString()
  @IsOptional()
  @Transform(({ value }) => (value ? sanitizeString(value) : undefined))
  @ApiProperty({ required: false })
  propagationBase?: string;

  @IsString()
  @IsOptional()
  @Transform(({ value }) => sanitizeString(value))
  @ApiProperty()
  generationProcess: string;

  @ValidateNested({ each: true })
  @Type(() => MapaContentDto)
  @ApiProperty({ type: [MapaContentDto] })
  data: MapaContentDto[];
  
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => RelatedMapDto)
  @ApiProperty({ type: [RelatedMapDto], required: false })
  relatedMaps?: RelatedMapDto[];
}
