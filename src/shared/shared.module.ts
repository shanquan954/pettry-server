import { Global, Module } from '@nestjs/common';
import { LoggerModule } from './logger/logger.module';
import { RedisModule } from './redis/redis.module';

@Global()
@Module({
  imports: [LoggerModule.register(true), RedisModule.register({})],
  exports: [LoggerModule, RedisModule],
})
export class SharedModule {}
