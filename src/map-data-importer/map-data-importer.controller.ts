import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { MapDataImporterService } from './map-data-importer.service';
import { CreateMapDataImporterDto } from './dto/create-map-data-importer.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { Multer } from 'multer';

@Controller('map-data-importer')
export class MapDataImporterController {
  constructor(
    private readonly mapDataImporterService: MapDataImporterService,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('arquivo'))
  create(
    @Body() createMapDataImporterDto: CreateMapDataImporterDto,
    @UploadedFile() file: Multer.File,
  ) {
    return this.mapDataImporterService.create(createMapDataImporterDto, file);
  }
}
