import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DatapointService } from './datapoint.service';
import { DatapointController } from './datapoint.controller';
import { DatapointSchema } from './entities/datapoint.entity';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'Datapoint', schema: DatapointSchema }])
  ],
  controllers: [DatapointController],
  providers: [DatapointService],
  exports: [DatapointService, MongooseModule]
})
export class DatapointModule {}
