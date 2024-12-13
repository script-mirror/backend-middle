import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber } from 'class-validator';

export class CreateDatapointDto {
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
  @IsString()
  measuringUnit?: string;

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
}
