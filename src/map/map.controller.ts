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


  // @Get('modelos-por-data/datasRodada')
  // @ApiResponse({ type: [Map] })
  // @ApiQuery({
  //   name: 'datas',
  //   required: true,
  //   type: [String],
  //   isArray: true,
  //   description: 'Um array de datas no formato: YYYY-MM-DD',
  // })
  // async findModelsByDates(
  //   @Query('datas', new ParseArrayPipe({ items: String, separator: ',' })) datesList: string[],
  // ) {
    
  //   console.log(`Requisição feita para "findModelsByDataRodada" com as datas: ${datesList}`);

  //   return await this.mapService.findModelsByDataRodada(datesList);
  // }

  // @Get('mapas-por-ids/idsSelecionados')
  // @ApiResponse({ type: [Map] })
  // @ApiQuery({
  //   name: 'datas',
  //   required: true,
  //   type: [String],
  //   isArray: true,
  //   description: 'Um array de ids de mapas',
  // })
  // async listMapsByID(
  //   @Query('datas', new ParseArrayPipe({ items: String, separator: ',' })) ids: string[],
  // ) {
    
  //   console.log(`Requisição feita para "listMapsByID" com os modelos: ${ids}`);

  //   return await this.mapService.listMapsByModels(ids);
  // }

  // @Get('valores-dos-mapas/idsSelecionados')
  // @ApiResponse({ type: [Map] })
  // @ApiQuery({
  //   name: 'datas',
  //   required: true,
  //   type: [String],
  //   isArray: true,
  //   description: 'Um array de ids de mapas',
  // })
  // async getMapValues(
  //   @Query('datas', new ParseArrayPipe({ items: String, separator: ',' })) filteredMapsIDS: string[],
  //   // @Query('filtros', new ParseArrayPipe({ items: String, separator: ',' })) selectedFilters: string[],
  // ) {
    
  //   console.log(`Requisição feita para "getMapValues" com os modelos: ${filteredMapsIDS}`);

  //   return await this.mapService.getMapValues(filteredMapsIDS);

  //   // console.log(`Requisição feita para "getMapValues" com os modelos: ${filteredMaps} e os filtros: ${selectedFilters}`);

  //   // return await this.mapService.getMapValues(filteredMaps, selectedFilters);
  // }
}

  

  
