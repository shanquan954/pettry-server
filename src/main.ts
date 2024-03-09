import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as process from 'process';
import { LoggerService } from './shared/logger/logger.service';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { BadRequestException, ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });
  const logger = app.get(LoggerService);
  app.useLogger(logger);
  app.enableCors();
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
    `Server running on http://localhost:${process.env.APP_PORT}`,
    'Bootstrap',
  );
  logger.log(
    `Swagger running on http://localhost:${process.env.APP_PORT}/api`,
    'Bootstrap',
  );
}
bootstrap();
