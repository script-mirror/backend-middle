import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Patch,
  Param,
  Delete,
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


  // @Get('modelos-por-data/data_rodada')
  // @ApiResponse({ type: [MapModel] })
  // @ApiQuery({
  //   name: 'datas',
  //   required: true,
  //   type: [String],
  //   description: 'Um array de datas no formato: YYYY-MM-DD',
  // })
  // findModelsByDates( @Query('datas') datas: string[] ) {
  //   console.log(datas);

  //   const datesList = datas.map(date => {
  //     const parsedDate = new Date(date); 
  //     parsedDate.setUTCHours(12, 28, 18, 127);
  //     return parsedDate;
  //   });

  //   console.log(datesList);
  
  //   return this.mapmodelService.findModelsByDates(datesList);
  // }

  

  // @Get(':modelos')
  // @ApiOperation({ summary: 'List datapoint by model' })
  // @ApiResponse({ type: [Datapoint] })
  // findByModel(@Param('modelos') modelos: Array<string>) {
  //   return this.datapointService.findByModel(modelos);
  // }
}

  

  
