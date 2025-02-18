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
// @Authentication() 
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

  @Get('id-chuva')
  @ApiOperation({ summary: 'Find maps by id_chuva' })
  @ApiResponse({ type: [Map] })
  findByIdChuva(@Query('id_chuva') id_chuva: number) {
    return this.mapService.findMapByIdChuva(id_chuva);
  }
}

  

  
