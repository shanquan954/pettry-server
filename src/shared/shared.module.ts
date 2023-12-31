import { Global, Module } from '@nestjs/common';
import { LoggerModule } from './logger/logger.module';

@Global()
@Module({
  imports: [LoggerModule.register(true)],
  exports: [LoggerModule],
})
export class SharedModule {}
