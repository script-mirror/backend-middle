import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MapService } from './map.service';
import { MapController } from './map.controller';
import { ModelController } from './model.controller';
import { Map, MapSchema } from './schemas/map.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'Map', schema: MapSchema }])
  ],
  controllers: [MapController, ModelController],
  providers: [MapService],
  exports: [MapService, MongooseModule]
})
export class MapModelModule {}
