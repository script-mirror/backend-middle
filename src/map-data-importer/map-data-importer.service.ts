import { Injectable } from '@nestjs/common';
import { CreateMapDataImporterDto } from './dto/create-map-data-importer.dto';
import { Multer } from 'multer';
import { ParquetReaderService } from '../shared/parquet-reader/parquet-reader.service';
import { DatapointService } from '../datapoint/datapoint.service';

@Injectable()
export class MapDataImporterService {
  constructor(
    private readonly parquetService: ParquetReaderService,
    private readonly datapointService: DatapointService,
  ) {}

  async createFromParquet(
    createMapDataImporterDto: CreateMapDataImporterDto,
    file: Multer.file,
  ) {
    this.parquetService.setFilepath(file);

    this.parquetService.readCustomMetadata().then((metadata) => {
      console.log(metadata);
    });

    this.parquetService.readData().then((data) => {
      data.map((data) => {
        this.datapointService.create({
          datetime: new Date(data.datetime),
          submercado: data.submercado,
          valor: data.valor,
        });
      });
    });

    const data = await this.parquetService.readData();
    return JSON.parse(JSON.stringify(data, this.replacer));
  }

  replacer(key, value) {
    if (typeof value === 'bigint') {
      return value.toString();
    }
    return value;
  }

  createFromJson(createMapDataImporterDto: CreateMapDataImporterDto) {
    createMapDataImporterDto.data.map((dto) => {
      this.datapointService.create({
        datetime: dto.datetime,
        submercado: dto.submercado,
        valor: dto.valor,
        analise_agrupamento: createMapDataImporterDto.analise_agrupamento,
        ano_merge: createMapDataImporterDto.ano_merge,
        grupo: createMapDataImporterDto.grupo,
        map_name: createMapDataImporterDto.map_name,
        modelo: createMapDataImporterDto.modelo,
        ree: createMapDataImporterDto.ree,
        rodada: createMapDataImporterDto.rodada,
        viez: createMapDataImporterDto.viez,
        membro: createMapDataImporterDto.membro,
      });
    });
  }
}
