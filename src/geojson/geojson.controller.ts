import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { GeoJsonService } from './geojson.service';

@ApiTags('GeoJSON')
@Controller('geojson')
export class GeoJsonController {
  constructor(private readonly geoJsonService: GeoJsonService) {}

  @Get()
  @ApiOperation({ summary: 'Get all GeoJSON data' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of all GeoJSON data',
  })
  async findAll() {
    const maps = await this.geoJsonService.findAll();
    return maps.map((map) => ({
      name: map.name,
      description: map.description,
      // Exclude the actual GeoJSON data from the list to reduce payload size
    }));
  }

  @Get(':name')
  @ApiOperation({ summary: 'Get GeoJSON data by name' })
  @ApiParam({
    name: 'name',
    description: 'Name of the GeoJSON data',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns the requested GeoJSON data',
  })
  @ApiResponse({ status: 404, description: 'GeoJSON data not found' })
  async findByName(@Param('name') name: string) {
    const map = await this.geoJsonService.findByName(name);
    if (!map) {
      throw new NotFoundException(`GeoJSON data with name "${name}" not found`);
    }
    return map;
  }
}
