import { ConfigurableModuleBuilder } from '@nestjs/common';
import { LoggerOptions } from 'typeorm';

export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } =
  new ConfigurableModuleBuilder<LoggerOptions>().build();
