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
import { Map } from './schemas/map.schema';
import { CreateMapDto } from './dto/create-map.dto';
import { UpdateMapDto } from './dto/update-map.dto';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Authentication } from '@nestjs-cognito/auth';

@Controller('map')
// @Authentication() //comente essa linha para testar local sem auth
@ApiTags('map')
export class MapController {
  constructor(private readonly mapService: MapService) {}

  @Post()
  @ApiOperation({ summary: 'Create a datapoint' })
  @ApiResponse({ type: Map })
  create(@Body() createMapDto: CreateMapDto) {
    return this.mapService.create(createMapDto);
  }

  @Get()
  @ApiOperation({ summary: 'List datapoint' })
  @ApiResponse({ type: [Map] })
  findAll() {
    return this.mapService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Find a datapoint by its ID' })
  @ApiResponse({ type: Map })
  findOne(@Param('id') id: string) {
    return this.mapService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update datapoint with the given ID' })
  @ApiResponse({ type: Map })
  update(
    @Param('id') id: string,
    @Body() updateDatapointDto: UpdateMapDto,
  ) {
    return this.mapService.update(id, updateDatapointDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete datapoint with the given ID' })
  @ApiResponse({ type: Map })
  remove(@Param('id') id: string) {
    return this.mapService.remove(id);
  }


  @Get('modelos-por-data/datasRodada')
  @ApiResponse({ type: [Map] })
  @ApiQuery({
    name: 'datas',
    required: true,
    type: [String],
    isArray: true,
    description: 'Um array de datas no formato: YYYY-MM-DD',
  })
  async findModelsByDates(
    @Query('datas', new ParseArrayPipe({ items: String, separator: ',' })) datesList: string[],
  ) {
    
    console.log(`Requisição feita para "findModelsByDataRodada" com as datas: ${datesList}`);

    return await this.mapService.findModelsByDataRodada(datesList);
  }

  @Get('mapas-por-modelos/modelosSelecionados')
  @ApiResponse({ type: [Map] })
  @ApiQuery({
    name: 'datas',
    required: true,
    type: [String],
    isArray: true,
    description: 'Um array de modelos e seus parâmetros de análise',
  })
  async listMapsByModels(
    @Query('datas', new ParseArrayPipe({ items: String, separator: ',' })) modelos: string[],
  ) {
    
    console.log(`Requisição feita para "listMapsByModels" com os modelos: ${modelos}`);

    return await this.mapService.listMapsByModels(modelos);
  }
  

  // @Get(':modelos')
  // @ApiOperation({ summary: 'List datapoint by model' })
  // @ApiResponse({ type: [Datapoint] })
  // findByModel(@Param('modelos') modelos: Array<string>) {
  //   return this.datapointService.findByModel(modelos);
  // }
}

  

  
