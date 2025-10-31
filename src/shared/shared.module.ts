import { DiscoveryModule } from '@golevelup/nestjs-discovery';
import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import process from 'process';
import { LogLevel } from 'typeorm';
import { LoggerModule } from './logger/logger.module';
import { RedisModule } from './redis/redis.module';

@Global()
@Module({
  imports: [
    LoggerModule.registerAsync({
      useFactory: () => {
        const logging = process.env.TYPEORM_LOGGING as unknown as string;
        if (!logging) return false;
        if (logging === 'all') return true;
        return (logging.split('|') as LogLevel[]);
      },
    }),
    RedisModule.register({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT, 10) || 6379,
      db: parseInt(process.env.REDIS_DB, 10) || 0,
      password: process.env.REDIS_PASSWORD,
      keyPrefix: 'nest-starter:',
    }),
    DiscoveryModule,
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: process.env.JWT_SECRET,
        signOptions: { expiresIn: process.env.JWT_EXPIRES },
      }),
    }),
  ],
  exports: [LoggerModule, RedisModule, JwtModule],
})
export class SharedModule { }
