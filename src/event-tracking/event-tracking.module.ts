import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DataSource, DataSourceOptions } from 'typeorm';
import { EventTrackingController } from './event-tracking.controller';
import { EventTrackingService } from './event-tracking.service';
import { Event } from './entities/event.entity';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      name: 'eventConnection',
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService): DataSourceOptions => ({
        type: 'mysql',
        host: configService.get('EVENT_DB_HOST', 'localhost'),
        port: configService.get('EVENT_DB_PORT', 3306),
        username: configService.get('EVENT_DB_USERNAME', 'root'),
        password: configService.get('EVENT_DB_PASSWORD', ''),
        database: configService.get('EVENT_DB_DATABASE', 'event_tracking'),
        entities: [Event],
        synchronize: configService.get('NODE_ENV') !== 'production',
        extra: {
          authPlugin: 'mysql_native_password'
        },
        // Add these MySQL 8 specific options
        ssl: configService.get('NODE_ENV') === 'production' ? {
          rejectUnauthorized: false
        } : undefined,
        driver: require('mysql2'),
        
      }),
      dataSourceFactory: async (options: DataSourceOptions) => {
        const dataSource = await new DataSource(options).initialize();
        return dataSource;
      },
    }),
    TypeOrmModule.forFeature([Event], 'eventConnection'),
  ],
  controllers: [EventTrackingController],
  providers: [EventTrackingService],
  exports: [EventTrackingService],
})
export class EventTrackingModule {}