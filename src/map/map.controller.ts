import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseArrayPipe,
} from '@nestjs/common';
import { MapService } from './map.service';
import { Map } from './schemas/map.schema';
import { CreateMapDto } from './dto/create-map.dto';
import { UpdateMapDto } from './dto/update-map.dto';
import { FilterMapDto } from './dto/filter-map.dto';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';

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

  @Post('filter')
  @ApiOperation({ summary: 'Filter maps by criteria' })
  @ApiResponse({
    type: [String],
    description: 'Array of map IDs that match the filter criteria',
  })
  filterMaps(@Body() filterMapDto: FilterMapDto) {
    return this.mapService.filterMaps(filterMapDto);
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

  @Get('all_values')
  @ApiOperation({ summary: 'Find all values by dates with optional map IDs' })
  @ApiQuery({
    name: 'datas',
    required: true,
    type: [String],
    isArray: true,
    description: 'Um array de datas no formato: YYYY-MM-DD',
  })
  @ApiQuery({
    name: 'mapIds',
    required: false,
    type: [String],
    isArray: true,
    description: 'Um array de IDs de mapas específicos (opcional)',
  })
  async getAllMapValuesByDates(
    @Query('datas', new ParseArrayPipe({ items: String, separator: ',' }))
    datesList: string[],
    @Query(
      'mapIds',
      new ParseArrayPipe({ items: String, separator: ',', optional: true }),
    )
    mapIds?: string[],
  ) {
    return await this.mapService.getAllMapValuesByDates(datesList, mapIds);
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
