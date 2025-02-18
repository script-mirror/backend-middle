import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MapService } from './map.service';
import { MapController } from './map.controller';
import { ModelController } from './model.controller';
import { Map, MapSchema } from './schemas/map.schema';
import { S3Service } from '../common/services/s3.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: Map.name, schema: MapSchema }])],
  controllers: [MapController, ModelController],
  providers: [MapService, S3Service],
  exports: [MapService, MongooseModule],
})
export class MapModelModule {}
