import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { CognitoAuthModule } from '@nestjs-cognito/auth';
import { MapDataImporterModule } from './map-data-importer/map-data-importer.module';
import { ParquetReaderModule } from './shared/parquet-reader/parquet-reader.module';
import { DatapointModule } from './datapoint/datapoint.module';
import { SeederModule } from './seeder/seeder.module';

// import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [

    ConfigModule.forRoot({
      isGlobal: true, // Make the ConfigModule global
    }),


    // Configurações para MySQL e SQLite:

    // TypeOrmModule.forRootAsync({
    //   imports: [ConfigModule],
    //   inject: [ConfigService],
    //   // useFactory: (configService: ConfigService) => ({
    //   //   type: 'postgres',
    //   //   host: configService.get('DATABASE_HOST') || 'localhost',
    //   //   port: Number(configService.get('DATABASE_PORT') || 3306),
    //   //   username: configService.get('DATABASE_USER') || 'admin',
    //   //   password: configService.get('DATABASE_PASSWORD') || 'password',
    //   //   database: configService.get('DATABASE_NAME') || 'back-middle',
    //   //   synchronize: true,
    //   //   // migrations: [join(__dirname, 'migrations', '*{.ts,.js}')],
    //   //   migrationsRun: false,
    //   //   autoLoadEntities: true,
    //   // }),
    //   // useFactory: (configService: ConfigService) => ({
    //   //   type: 'sqlite',
    //   //   database: configService.get('DATABASE_NAME') || ':memory:',
    //   //   synchronize: true,
    //   //   // migrations: [join(__dirname, 'migrations', '*{.ts,.js}')],
    //   //   migrationsRun: false,
    //   //   autoLoadEntities: true,
    //   // }),
    // }), 
    

    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URL') || 'mongodb://localhost:27017',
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
    SeederModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
