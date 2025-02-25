import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { MapService } from './map.service';
import { Map } from './schemas/map.schema';
import { CreateMapDto } from './dto/create-map.dto';
import { UpdateMapDto } from './dto/update-map.dto';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@Controller('map')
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

  @Get('id_type/:idType')
  @ApiOperation({ summary: 'Find a datapoint by its ID Type' })
  @ApiResponse({ type: Map })
  findOneByIdType(@Param('idType') idType: string) {
    return this.mapService.findOneByIdType(idType);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update datapoint with the given ID' })
  @ApiResponse({ type: Map })
  update(@Param('id') id: string, @Body() updateDatapointDto: UpdateMapDto) {
    return this.mapService.update(id, updateDatapointDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete datapoint with the given ID' })
  @ApiResponse({ type: Map })
  remove(@Param('id') id: string) {
    return this.mapService.remove(id);
  }
}
