import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
// This works btw
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  const configService = app.get(ConfigService);

  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      stopAtFirstError: true
    }),
  );

  if (configService.get<string>('NODE_ENV') !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Inkflow API')
      .setDescription('Inkflow REST API')
      .setVersion('1.0')
      .addBearerAuth()
      .build();

      const documentFactory = () => SwaggerModule.createDocument(app, swaggerConfig);

      SwaggerModule.setup('api', app, documentFactory, { swaggerOptions: {persistAuthorization: true} });

  }

  
  app.enableShutdownHooks();

  const port = configService.get<number>('PORT') || 3000;
  await app.listen(port);

}
await bootstrap();
