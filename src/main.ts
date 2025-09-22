import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { urlencoded, json } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.enableCors({
    origin: [
      'http://localhost:4200',
      'http://localhost:3000',
      'https://main.d2xsdrugrvc2p.amplifyapp.com',
      'https://qa.d2xsdrugrvc2p.amplifyapp.com',
      'https://main.d3ixpb9bpe4o0d.amplifyapp.com',
      'https://qa.d3ixpb9bpe4o0d.amplifyapp.com',
      'https://tradingenergiarz.com/backend',

    ],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  app.useGlobalPipes(new ValidationPipe());

  app.setGlobalPrefix('api');

  app.use(json({ limit: '50mb' }));
  app.use(urlencoded({ extended: true, limit: '50mb' }));
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      enableDebugMessages: true,
      disableErrorMessages: false,
      validationError: {
        target: false,
        value: true,
      },
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Documentação API Trading Power')
    .setDescription('API description')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Enter JWT token',
        in: 'header',
      },
      'access-token',
    )
    .addServer('https://tradingenergiarz.com/backend', 'Production')
    .addServer('http://localhost:3000', 'Local / Development')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);

  // Apply security globally to all operations
  document.security = [{ 'access-token': [] }];

  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      filter: true,
      displayRequestDuration: true,
      docExpansion: 'list',
      showExtensions: true,
      deepLinking: true,
      operationsSorter: 'alpha',
      tagsSorter: 'alpha',
    },
  });



  await app.listen(3000);
}

bootstrap();
