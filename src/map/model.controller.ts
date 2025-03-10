import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Patch,
  Param,
  Delete,
  ParseArrayPipe,
} from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';
import { MapService } from './map.service';
import { ApiResponse, ApiTags } from '@nestjs/swagger';
import { Authentication } from '@nestjs-cognito/auth';

export class Model {
  _id: string;
  modelo: string;
  rodada: string;
  membro: string;
  grupo: string;
}

@Controller('model')
// @Authentication() //comente essa linha para testar local sem auth
@ApiTags('model')
export class ModelController {
  constructor(private readonly mapService: MapService) {}

  @Get()
  @ApiResponse({ type: [Model] })
  @ApiQuery({
    name: 'datas',
    required: true,
    type: [String],
    isArray: true,
    description: 'Um array de datas no formato: YYYY-MM-DD',
  })
  async findAllMetaDataByDataRodada(
    @Query('datas', new ParseArrayPipe({ items: String, separator: ',' }))
    datesList: string[],
  ) {
    console.log(
      `Requisição feita para "findAllMetaDataByDataRodada" com as datas: ${datesList}`,
    );

    return await this.mapService.findAllMetaDataByDataRodada(datesList);
  }
}
