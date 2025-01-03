import { ApiProperty } from '@nestjs/swagger';
import { IsDate, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class ValoresItemDto {
  @IsString()
  @ApiProperty()
  valor: string;

  @IsDate()
  @ApiProperty({ type: String, format: 'date-time' })
  dataReferente: Date;
}

class AgrupamentoTypeDto {
  @IsString()
  @ApiProperty()
  valorAgrupamento: string;

  @IsOptional()
  @IsString()
  @ApiProperty()
  tipo?: string;
}

class DataItemDto {
  @ValidateNested({ each: true })
  @Type(() => ValoresItemDto)
  @ApiProperty({ type: [ValoresItemDto] })
  valoresMapa: ValoresItemDto[];

  @IsOptional()
  @IsString()
  @ApiProperty()
  measuringUnit?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => AgrupamentoTypeDto)
  @ApiProperty({ type: AgrupamentoTypeDto })
  agrupamento?: AgrupamentoTypeDto;
}

export class CreateMapDto {
  @IsDate()
  @ApiProperty({ type: String, format: 'date-time' })
  dataRodada: Date;

  @IsOptional()
  @IsString()
  @ApiProperty()
  mapName?: string;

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
  anoMerge?: string;

  @IsOptional()
  @IsString()
  @ApiProperty()
  analiseAgrupamento?: string;

  @IsOptional()
  @IsString()
  @ApiProperty()
  membro?: string;

  @ValidateNested({ each: true })
  @Type(() => DataItemDto)
  @ApiProperty({ type: [DataItemDto] })
  data: DataItemDto[];
}