import { Module } from '@nestjs/common';
import { SystemModule } from './system/system.module';
import { AuthModule } from './auth/auth.module';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from './auth/auth.guard';
import { AccountModule } from './account/account.module';

@Module({
  imports: [SystemModule, AuthModule, AccountModule],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
  ],
})
export class AdminModule {}
