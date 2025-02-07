import { ApiProperty } from '@nestjs/swagger';
import { IsDate, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested} from 'class-validator';
import { Type } from 'class-transformer';

class ValoresItemDto {
  @IsNumber()
  @ApiProperty()
  valor: number;

  @IsNotEmpty()
  @IsDate()
  @ApiProperty()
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
  @IsNotEmpty()
  @IsDate()
  @ApiProperty()
  dataRodada: Date;

  @IsOptional()
  @IsDate()
  @ApiProperty()
  dataFinal?: Date;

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