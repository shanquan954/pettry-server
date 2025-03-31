import { ClassSerializerInterceptor, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import process from 'process';
import { AppController } from './app.controller';
import { HttpExceptionFilter } from './common/filters/http.exception.filter';
import { HttpInterceptor } from './common/interceptors/http.interceptor';
import { AdminModule } from './modules/admin/admin.module';
import { Menu } from './modules/admin/system/menu/menu.entity';
import { Role } from './modules/admin/system/role/role.entity';
import { User } from './modules/admin/system/user/user.entity';
import { TypeormLoggerService } from './shared/logger/typeorm-logger.service';
import { SharedModule } from './shared/shared.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [`.env.local`, `.env.${process.env.NODE_ENV}`, '.env'],
    }),
    TypeOrmModule.forRootAsync({
      inject: [TypeormLoggerService],
      imports: [SharedModule],
      useFactory: (typeormLoggerService: TypeormLoggerService) => ({
        type: 'mysql',
        host: process.env.MYSQL_HOST,
        port: Number.parseInt(process.env.MYSQL_PORT, 10) || 3306,
        username: process.env.MYSQL_USERNAME,
        password: process.env.MYSQL_PASSWORD,
        database: process.env.MYSQL_DATABASE,
        entities: [User, Role, Menu],
        synchronize: true,
        cache: {
          type: 'ioredis',
          options: {
            host: process.env.REDIS_HOST || 'localhost',
            port: Number.parseInt(process.env.REDIS_PORT, 10) || 6379,
            password: process.env.REDIS_PASSWORD,
            db: Number.parseInt(process.env.REDIS_DB, 10) || 0,
            keyPrefix: process.env.REDIS_PREFIX + ':' || 'nest-starter:',
          },
        },
        logger: typeormLoggerService,
      }),
    }),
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
