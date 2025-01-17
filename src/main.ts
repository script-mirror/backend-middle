import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe());
  
  app.setGlobalPrefix('backend');

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Documentação API Trading Power')
    .setDescription('API description')
    .setVersion('1.0')
    .build();
  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('backend/docs', app, swaggerDocument);

  app.enableCors({
    origin: ['http://localhost:4200', 'https://main.d2xsdrugrvc2p.amplifyapp.com'],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  await app.listen(3000);
}
bootstrap();
