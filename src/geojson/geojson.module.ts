import { Module } from '@nestjs/common';
import { GeoJsonController } from './geojson.controller';
import { GeoJsonService } from './geojson.service';

@Module({
  controllers: [GeoJsonController],
  providers: [GeoJsonService],
  exports: [GeoJsonService],
})
export class GeoJsonModule {}
