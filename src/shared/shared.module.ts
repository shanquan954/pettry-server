import { Global, Module } from '@nestjs/common';
import { LoggerModule } from './logger/logger.module';
import { RedisModule } from './redis/redis.module';
import { JwtModule } from '@nestjs/jwt';
import { DiscoveryModule } from '@golevelup/nestjs-discovery';

@Global()
@Module({
  imports: [
    LoggerModule.register(['warn']),
    RedisModule.register({}),
    DiscoveryModule,
    JwtModule.register({
      secret: 'secretKey',
      signOptions: { expiresIn: '7d' },
    }),
  ],
  exports: [LoggerModule, RedisModule, JwtModule],
})
export class SharedModule {}
