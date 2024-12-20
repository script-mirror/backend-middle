import { Module } from '@nestjs/common';
import { SeederService } from './seeder.service';
import { SeederController } from './seeder.controller';
import { MongooseModule } from '@nestjs/mongoose';    
import { DatapointModule } from 'src/datapoint/datapoint.module';
import { Datapoint, DatapointSchema } from '../datapoint/entities/datapoint.entity';

@Module({
    imports: [
        DatapointModule,
        MongooseModule.forFeature([{ name: Datapoint.name, schema: DatapointSchema }]),
    ],
    controllers: [SeederController],
    providers: [SeederService],
})

export class SeederModule {

}