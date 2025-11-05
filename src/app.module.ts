import Entities from '#/entities/index.entity';
import { ClassSerializerInterceptor, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ServeStaticModule } from '@nestjs/serve-static';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import process from 'process';
import { AppController } from './app.controller';
import { HttpExceptionFilter } from './common/filters/http.exception.filter';
import { HttpInterceptor } from './common/interceptors/http.interceptor';
import { AdminModule } from './modules/admin/admin.module';
import { TypeormLoggerService } from './shared/logger/typeorm-logger.service';
import { SharedModule } from './shared/shared.module';
import { EventModule } from './modules/websocket/event.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [`.env.local`, `.env.${process.env.NODE_ENV}`, '.env'],
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'upload'),
      serveRoot: '/upload',
    }),
    TypeOrmModule.forRootAsync({
      inject: [TypeormLoggerService],
      imports: [SharedModule],
      useFactory: (typeormLoggerService: TypeormLoggerService) => ({
        type: 'postgres',
        host: process.env.POSTGRES_HOST || 'localhost',
        port: Number.parseInt(process.env.POSTGRES_PORT, 10) || 5432,
        username: process.env.POSTGRES_USERNAME,
        password: process.env.POSTGRES_PASSWORD,
        database: process.env.POSTGRES_DATABASE,
        entities: Entities,
        cache: {
          type: 'ioredis',
          options: {
            host: process.env.REDIS_HOST || 'localhost',
            port: Number.parseInt(process.env.REDIS_PORT, 10) || 6379,
            password: process.env.REDIS_PASSWORD,
            db: Number.parseInt(process.env.REDIS_DB, 10) || 0,
            keyPrefix: (process.env.REDIS_PREFIX + ':') || 'nest-starter:',
          },
        },
        logger: typeormLoggerService,
      }),
    }),
    EventModule,
    AdminModule,
    SharedModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: HttpInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ClassSerializerInterceptor,
    },
  ],
  controllers: [AppController],
})
export class AppModule { }
