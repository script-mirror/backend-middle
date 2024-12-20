import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { DatapointService } from './datapoint.service';
import { Datapoint } from './entities/datapoint.entity';
import { CreateDatapointDto } from './dto/create-datapoint.dto';
import { UpdateDatapointDto } from './dto/update-datapoint.dto';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Authentication } from '@nestjs-cognito/auth';

@Controller('datapoint')
// @Authentication() //comente essa linha para testar local sem auth
@ApiTags('datapoint')
export class DatapointController {
  constructor(private readonly datapointService: DatapointService) {}

  @Post()
  @ApiOperation({ summary: 'Create a datapoint' })
  @ApiResponse({ type: Datapoint })
  create(@Body() createDatapointDto: CreateDatapointDto) {
    return this.datapointService.create(createDatapointDto);
  }

  @Get()
  @ApiOperation({ summary: 'List datapoint' })
  @ApiResponse({ type: [Datapoint] })
  findAll() {
    return this.datapointService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Find a datapoint by its ID' })
  @ApiResponse({ type: Datapoint })
  findOne(@Param('id') id: string) {
    return this.datapointService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update datapoint with the given ID' })
  @ApiResponse({ type: Datapoint })
  update(
    @Param('id') id: string,
    @Body() updateDatapointDto: UpdateDatapointDto,
  ) {
    return this.datapointService.update(id, updateDatapointDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete datapoint with the given ID' })
  @ApiResponse({ type: Datapoint })
  remove(@Param('id') id: string) {
    return this.datapointService.remove(id);
  }

  

  // @Get(':modelos')
  // @ApiOperation({ summary: 'List datapoint by model' })
  // @ApiResponse({ type: [Datapoint] })
  // findByModel(@Param('modelos') modelos: Array<string>) {
  //   return this.datapointService.findByModel(modelos);
  // }
}
