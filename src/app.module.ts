import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CognitoAuthModule } from '@nestjs-cognito/auth';
import { MapDataImporterModule } from './map-data-importer/map-data-importer.module';
import { ParquetReaderModule } from './shared/parquet-reader/parquet-reader.module';
import { DatapointModule } from './datapoint/datapoint.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // Make the ConfigModule global
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      // useFactory: (configService: ConfigService) => ({
      //   type: 'postgres',
      //   host: configService.get('DATABASE_HOST') || 'localhost',
      //   port: Number(configService.get('DATABASE_PORT') || 3306),
      //   username: configService.get('DATABASE_USER') || 'admin',
      //   password: configService.get('DATABASE_PASSWORD') || 'password',
      //   database: configService.get('DATABASE_NAME') || 'back-middle',
      //   synchronize: true,
      //   // migrations: [join(__dirname, 'migrations', '*{.ts,.js}')],
      //   migrationsRun: false,
      //   autoLoadEntities: true,
      // }),
      // useFactory: (configService: ConfigService) => ({
      //   type: 'sqlite',
      //   database: configService.get('DATABASE_NAME') || ':memory:',
      //   synchronize: true,
      //   // migrations: [join(__dirname, 'migrations', '*{.ts,.js}')],
      //   migrationsRun: false,
      //   autoLoadEntities: true,
      // }),

      useFactory: (configService: ConfigService) => ({
        type: 'mongodb',
        url: configService.get<string>('MONGO_URL') || 'mongodb://localhost:27017',
        database: configService.get<string>('DATABASE_NAME') || ':memory:',
        useNewUrlParser: true,
        useUnifiedTopology: true,
        autoLoadEntities: true,
        synchronize: true, 
      }),
    }),
    CognitoAuthModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        jwtVerifier: {
          userPoolId: configService.get('COGNITO_USER_POOL_ID') as string,
          clientId: configService.get('COGNITO_CLIENT_ID'),
          tokenUse: 'access',
        },
      }),
      inject: [ConfigService],
    }),
    MapDataImporterModule,
    ParquetReaderModule,
    DatapointModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
