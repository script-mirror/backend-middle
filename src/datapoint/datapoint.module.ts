import { Module } from '@nestjs/common';
import { DatapointService } from './datapoint.service';
import { DatapointController } from './datapoint.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Datapoint } from './entities/datapoint.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Datapoint])],
  controllers: [DatapointController],
  providers: [DatapointService],
})
export class DatapointModule {}
