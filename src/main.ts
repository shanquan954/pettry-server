import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as process from 'process';
import { AppModule } from './app.module';
import { LoggerService } from './shared/logger/logger.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const logger = app.get(LoggerService);
  app.useLogger(logger);

  app.enableCors({
    origin: process.env.CORS_ORIGIN.includes(',') ? process.env.CORS_ORIGIN.split(',') : process.env.CORS_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      exceptionFactory: (errors) => {
        return new BadRequestException(Object.values(errors[0].constraints)[0]);
      },
    }),
  );

  if (process.env.NODE_ENV === 'development') {
    // swagger
    const documentConfig = new DocumentBuilder()
      .setTitle(process.env.APP_NAME)
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, documentConfig);
    SwaggerModule.setup('api', app, document);
  }

  await app.listen(process.env.APP_PORT);
  logger.log(
    `Server  running on http://localhost:${process.env.APP_PORT}`,
    'Bootstrap',
  );
  logger.log(
    `Swagger running on http://localhost:${process.env.APP_PORT}/api`,
    'Bootstrap',
  );
}
bootstrap();
