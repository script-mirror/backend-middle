import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsString,
  IsEnum,
  IsBoolean,
  ValidateNested,
  IsNumber,
  IsDate,
  IsOptional,
} from 'class-validator';
import { MapTypeEnum } from '../enums/map-type.enum';
import { ModeloEnum } from '../enums/map-modelo-enum';

/**
 * Sanitizes and trims a string value
 * @param value - The input string to sanitize
 * @returns The sanitized and trimmed string
 */
const sanitizeString = (value: string): string => {
  if (typeof value !== 'string') return value;
  return value.replace(/<[^>]*>/g, '').trim();
};

export class FilterValorBaseDto {
  @IsOptional()
  @IsNumber()
  @ApiProperty({ required: false })
  valor?: number;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({ required: false })
  dataReferente?: Date;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => sanitizeString(value))
  @ApiProperty({ required: false })
  valorAgrupamento?: string;
}

export class FilterMapaContentDto {
  @IsOptional()
  @ValidateNested()
  @Type(() => FilterValorBaseDto)
  @ApiProperty({ type: [FilterValorBaseDto], required: false })
  valoresMapa?: FilterValorBaseDto[];

  @IsOptional()
  @IsString()
  @IsEnum(['posto', 'usina', 'subbacia', 'bacia', 'submercado', 'ree'])
  @Transform(({ value }) => sanitizeString(value))
  @ApiProperty({
    enum: ['posto', 'usina', 'subbacia', 'bacia', 'submercado', 'ree'],
    required: false,
  })
  agrupamento?: string;
}

export class FilterRelatedMapDto {
  @IsOptional()
  @IsString()
  @IsEnum(MapTypeEnum)
  @Transform(({ value }) => sanitizeString(value))
  @ApiProperty({ enum: MapTypeEnum, enumName: 'MapTypeEnum', required: false })
  type?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  mapId?: string;
}

export class FilterMapDto {
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({ required: false })
  dataRodada?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({ required: false })
  dataFinal?: Date;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value ? sanitizeString(value) : undefined))
  @ApiProperty({ required: false })
  mapName?: string;

  @IsOptional()
  @IsEnum(MapTypeEnum)
  @Transform(({ value }) => sanitizeString(value))
  @ApiProperty({ enum: MapTypeEnum, enumName: 'MapTypeEnum', required: false })
  mapType?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value ? sanitizeString(value) : undefined))
  @ApiProperty({ required: false })
  idType?: string;

  @IsOptional()
  @IsEnum(ModeloEnum)
  @Transform(({ value }) => sanitizeString(value))
  @ApiProperty({
    enum: ModeloEnum,
    required: false,
    description: 'Model type filter',
  })
  modelo?: ModeloEnum;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value ? sanitizeString(value) : undefined))
  @ApiProperty({ required: false })
  priority?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => sanitizeString(value))
  @ApiProperty({ required: false })
  grupo?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => sanitizeString(value))
  @ApiProperty({ required: false })
  rodada?: string;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({ required: false })
  viez?: boolean;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => sanitizeString(value))
  @ApiProperty({ required: false })
  membro?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value ? sanitizeString(value) : undefined))
  @ApiProperty({ required: false })
  color?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => sanitizeString(value))
  @ApiProperty({ required: false })
  measuringUnit?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value ? sanitizeString(value) : undefined))
  @ApiProperty({ required: false })
  propagationBase?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => sanitizeString(value))
  @ApiProperty({ required: false })
  generationProcess?: string;

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => FilterMapaContentDto)
  @ApiProperty({ type: [FilterMapaContentDto], required: false })
  data?: FilterMapaContentDto[];

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => FilterRelatedMapDto)
  @ApiProperty({ type: [FilterRelatedMapDto], required: false })
  relatedMaps?: FilterRelatedMapDto[];

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  graphType?: string;
}