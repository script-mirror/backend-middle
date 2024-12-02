import { Injectable } from '@nestjs/common';
import { CreateMapDataImporterDto } from './dto/create-map-data-importer.dto';
import { UpdateMapDataImporterDto } from './dto/update-map-data-importer.dto';
import { Multer } from 'multer';
// import { ParquetReader } from 'parquets';
import * as duckdb from 'duckdb';
import * as fs from 'node:fs';
import { ParquetReaderService } from '../shared/parquet-reader/parquet-reader.service';

@Injectable()
export class MapDataImporterService {
  constructor(private readonly parquetService: ParquetReaderService) {}

  async create(
    createMapDataImporterDto: CreateMapDataImporterDto,
    file: Multer.file,
  ) {
    this.parquetService.setFilepath(file);

    console.log('Metadata:');
    const data = await this.parquetService.readData();
    return JSON.parse(JSON.stringify(data, this.replacer));
  }

  replacer(key, value) {
    if (typeof value === 'bigint') {
      return value.toString();
    }
    return value;
  }
}
