import { ApiProperty } from '@nestjs/swagger';
import { IsDate, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested} from 'class-validator';
import { Type } from 'class-transformer';

class ValoresItemDto {
  @IsNumber()
  @ApiProperty()
  valor: number;

  @IsNotEmpty()
  @ApiProperty()
  dataReferente: string;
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
  @IsNotEmpty()
  @ApiProperty()
  dataRodada: string;

  @IsOptional()
  @IsString()
  @ApiProperty()
  dataFinal?: string;

  @IsOptional()
  @IsString()
  @ApiProperty()
  mapName?: string;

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
  @ApiProperty()
  viez?: boolean;

  @IsOptional()
  @IsString()
  @ApiProperty()
  membro?: string;

  @IsOptional()
  @IsString()
  @ApiProperty()
  color?: string;

  @ValidateNested({ each: true })
  @Type(() => DataItemDto)
  @ApiProperty({ type: [DataItemDto] })
  data: DataItemDto[];
}