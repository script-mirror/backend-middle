import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { MapService } from './map.service';
import { MapController } from './map.controller';
import { ModelController } from './model.controller';
import { Map, MapSchema } from './schemas/map.schema';
import { S3Service } from '../common/services/s3.service';
import { ColorMappingService } from './color-map.service';

@Module({
  imports: [
    ConfigModule,
    MongooseModule.forFeature([{ name: Map.name, schema: MapSchema }], 'map'),
  ],
  controllers: [MapController, ModelController],
  providers: [MapService, S3Service, ColorMappingService],
  exports: [MapService, MongooseModule],
})
export class MapModelModule {}
