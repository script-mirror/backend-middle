import {
  Controller,
  Post,
  Body,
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
    return this.mapDataImporterService.createFromParquet(
      createMapDataImporterDto,
      file,
    );
  }

  @Post('/json')
  createFromJson(@Body() createMapDataImporterDto: CreateMapDataImporterDto) {
    return this.mapDataImporterService.createFromJson(createMapDataImporterDto);
  }
}
