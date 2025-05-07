import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule, MongooseModuleFactoryOptions } from '@nestjs/mongoose';
import { MapModelModule } from './map/map.module';
import { SeederModule } from './seeder/seeder.module';
import { AuthModule } from '@raizen-energy/nestjs-cognito';
import { GeoJsonModule } from './geojson/geojson.module';
import { EventTrackingModule } from './event-tracking/event-tracking.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (
        configService: ConfigService,
      ): MongooseModuleFactoryOptions => ({
        uri:
          configService.get<string>('MONGO_URL') ||
          'mongodb://localhost:27017/data_viz',
        retryAttempts: 3,
        retryDelay: 1000,
      }),
    }),
    AuthModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        userPools: [
          {
            clientId: null,
            tokenUse: null,
            userPoolId: configService.getOrThrow('COGNITO_USER_POOL_ID'),
          },
        ],
        insecurelyDisableAuth:
          configService.get('INSECURELY_DISABLE_AUTH') === 'true',
        requestUrlExceptions: ['/health/liveness', '/health/readiness'],
        requestHeaderName: 'authorization',
      }),
    }),
    MapModelModule,
    SeederModule,
    GeoJsonModule,
    EventTrackingModule,
    
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
