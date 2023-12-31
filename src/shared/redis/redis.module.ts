import { Module } from '@nestjs/common';
import { ConfigurableModuleClass } from './redis.config';
import { RedisService } from './redis.service';

@Module({
  providers: [RedisService],
  exports: [RedisService],
})
export class RedisModule extends ConfigurableModuleClass {}
