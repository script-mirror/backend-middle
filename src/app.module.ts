import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { CognitoAuthModule } from '@nestjs-cognito/auth';
// import { ParquetReaderModule } from './shared/parquet-reader/parquet-reader.module';
import { MapModelModule } from './map/map.module';
import { SeederModule } from './seeder/seeder.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // Make the ConfigModule global
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri:
          configService.get<string>('MONGO_URL') ||
          'mongodb://admin:S3cwXNhK3TFqnKYfCrafQv4ZziZZflVz@localhost:27017',
        retryAttempts: 3,
        retryDelay: 1000,
      }),
    }),
    CognitoAuthModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        jwtVerifier: {
          userPoolId: configService.get('COGNITO_USER_POOL_ID') as string,
          clientId: null,
          tokenUse: null,
        },
      }),
      inject: [ConfigService],
    }),
    // ParquetReaderModule, // Commented out parquet reader
    MapModelModule,
    SeederModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
