import {
  Controller,
  Post,
  Body,
  UseInterceptors,
  UploadedFile,
  UseGuards,
} from '@nestjs/common';
import { MapDataImporterService } from './map-data-importer.service';
import { CreateMapDataImporterDto } from './dto/create-map-data-importer.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { Multer } from 'multer';
import { ApiOperation } from '@nestjs/swagger';
import { BasicAuthGuard } from '../shared/auth/basic-auth.guard';

@Controller('map-data-importer')
@UseGuards(BasicAuthGuard)
export class MapDataImporterController {
  constructor(
    private readonly mapDataImporterService: MapDataImporterService,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('arquivo'))
  @ApiOperation({ summary: 'Passe um arquivo parquet via form-data' })
  create(@UploadedFile() file: Multer.File) {
    return this.mapDataImporterService.createFromParquet(file);
  }

  @Post('/json')
  createFromJson(@Body() createMapDataImporterDto: CreateMapDataImporterDto) {
    return this.mapDataImporterService.createFromJson(createMapDataImporterDto);
  }
}
