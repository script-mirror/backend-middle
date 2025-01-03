import { Module } from '@nestjs/common';
import { SeederService } from './seeder.service';
import { SeederController } from './seeder.controller';
import { MongooseModule } from '@nestjs/mongoose';    
import { MapModelModule } from 'src/map/map.module';
import { Map, MapSchema } from '../map/schemas/map.schema';

@Module({
    imports: [
        MapModelModule,
        MongooseModule.forFeature([{ name: Map.name, schema: MapSchema }]),
    ],
    controllers: [SeederController],
    providers: [SeederService],
})

export class SeederModule {

}