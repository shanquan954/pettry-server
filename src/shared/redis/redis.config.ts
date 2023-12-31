import { ConfigurableModuleBuilder } from '@nestjs/common';
import { RedisModuleOptions } from './redis.interface';

export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } =
  new ConfigurableModuleBuilder<
    RedisModuleOptions | RedisModuleOptions[]
  >().build();
