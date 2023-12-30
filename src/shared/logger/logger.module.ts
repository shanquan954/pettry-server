import { Module } from '@nestjs/common';
import { LoggerService } from './logger.service';
import { TypeormLoggerService } from './typeorm-logger.service';
import { ConfigurableModuleClass } from './logger.configure';

@Module({
  providers: [LoggerService, TypeormLoggerService],
  exports: [LoggerService, TypeormLoggerService],
})
export class LoggerModule extends ConfigurableModuleClass {}
