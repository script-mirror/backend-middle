import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule, MongooseModuleFactoryOptions } from '@nestjs/mongoose';
// import { ParquetReaderModule } from './shared/parquet-reader/parquet-reader.module';
import { MapModelModule } from './map/map.module';
import { SeederModule } from './seeder/seeder.module';
import { AuthModule } from '@raizen-energy/nestjs-cognito';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // Make the ConfigModule global
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService): MongooseModuleFactoryOptions => ({
        uri: configService.get<string>('MONGO_URL') ||
          'mongodb://admin:S3cwXNhK3TFqnKYfCrafQv4ZziZZflVz@localhost:27017',
        retryAttempts: 3,
        retryDelay: 1000,
        allowPartialTrustChain: undefined,
        ALPNProtocols: undefined,
        ca: undefined,
        cert: undefined,
        checkServerIdentity: undefined,
        ciphers: undefined,
        crl: undefined,
        ecdhCurve: undefined,
        key: undefined,
        minDHSize: undefined,
        passphrase: undefined,
        pfx: undefined,
        rejectUnauthorized: undefined,
        secureContext: undefined,
        secureProtocol: undefined,
        servername: undefined,
        session: undefined,
        autoSelectFamily: undefined,
        autoSelectFamilyAttemptTimeout: undefined,
        family: undefined,
        hints: undefined,
        localAddress: undefined,
        localPort: undefined,
        lookup: undefined
      }),
    }),
    AuthModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        // List of authorized Cognito user pools
        userPools: [
          {
            // Authorized client ID or null if want to allow any client ID
            clientId: null,
            // Authorized token use: "id", "access" or null if want to allow any token use
            tokenUse: null,
            // Cognito User Pool ID, including region. Example: us-east-2_cdKDJ9hzc
            userPoolId: configService.getOrThrow('COGNITO_USER_POOL_ID'),
          },
        ],
        insecurelyDisableAuth:
          configService.get('INSECURELY_DISABLE_AUTH') === 'true',
        // List of URLs which bypass authentication
        insecurelyDisableAuth: configService.get('INSECURELY_DISABLE_AUTH') === 'true',
        requestUrlExceptions: ['/health/liveness', '/health/readiness'],
        // Optional: name of the HTTP header containing the JWT token as a value. "Bearer " will be removed from the value.
        requestHeaderName: 'authorization',
      }),
    }),
    // ParquetReaderModule, // Commented out parquet reader
    MapModelModule,
    SeederModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
