import { Module } from '@nestjs/common';
import { SeederService } from './seeder.service';
import { SeederController } from './seeder.controller';
import { MapModelModule } from 'src/map/map.module';

@Module({
    imports: [
        MapModelModule,
    ],
    controllers: [SeederController],
    providers: [SeederService],
})
export class SeederModule {}