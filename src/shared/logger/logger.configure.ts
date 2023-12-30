import { ConfigurableModuleBuilder } from '@nestjs/common';
import { LoggerOptions } from 'typeorm';

export interface ConfigModuleOptions {
  options: LoggerOptions;
}

export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } =
  new ConfigurableModuleBuilder<ConfigModuleOptions>().build();
