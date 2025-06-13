import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { PluviaService } from './pluvia.service';
import { PluviaAuthService } from './pluvia-auth.service';
import { ResultadoService } from './resultado.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Previsao, PrevisaoSchema } from './schemas/previsao.schema';
import { S3Service } from '../common/services/s3.service';
import { SchedulerService } from './scheduler.service';
import { EnaProcessor } from './ena/ena.processor';
import { MapTransformer } from './ena/map-transformer';
import { MapService } from 'src/map/map.service';
import { MapModelModule } from 'src/map/map.module';
import { FileProcessingService } from './file-processing.service';

@Module({
  imports: [
    HttpModule,
    ConfigModule,
    MongooseModule.forFeature([
      { name: Previsao.name, schema: PrevisaoSchema },
    ], 'pluvia-importer'),
    MapModelModule, // Assuming MapService is needed for EnaProcessor
  ],
  controllers: [],
  providers: [PluviaService, PluviaAuthService, ResultadoService, S3Service, SchedulerService, EnaProcessor, MapTransformer, FileProcessingService],
  exports: [PluviaService, ResultadoService, MongooseModule],
})
export class PluviaModule {}
