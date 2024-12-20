import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { MapDataImporterService } from './map-data-importer.service';
import { MapDataImporterController } from './map-data-importer.controller';
import { MapDataImporterSchema } from './entities/map-data-importer.entity';
import { JwtMiddleware } from '../shared/jwt.middleware';
import { ParquetReaderService } from '../shared/parquet-reader/parquet-reader.service';
import { ParquetReaderModule } from '../shared/parquet-reader/parquet-reader.module';
import { DatapointModule } from '../datapoint/datapoint.module';
import { DatapointService } from '../datapoint/datapoint.service';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    ParquetReaderModule,
    DatapointModule,
    MongooseModule.forFeature([{ name: 'MapDataImporter', schema: MapDataImporterSchema }]),
  ],
  controllers: [MapDataImporterController],
  providers: [MapDataImporterService, ParquetReaderService, DatapointService],
})
export class MapDataImporterModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(JwtMiddleware)
      .forRoutes({ path: 'map-data-importer', method: RequestMethod.POST });
  }
}
