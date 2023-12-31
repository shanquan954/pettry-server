import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { map, Observable } from 'rxjs';
import { Result } from '../class/result.class';
import { Reflector } from '@nestjs/core';
import { TRANSFORM_KEEP_KEY_METADATA } from '../constants/decorators.constants';
import { LoggerService } from '../../shared/logger/logger.service';

@Injectable()
export class HttpInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly loggerService: LoggerService,
  ) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<any> | Promise<Observable<any>> {
    const url = context.switchToHttp().getRequest().url;
    // 在执行next.handle()之前，我们可以在这里做一些事情
    this.loggerService.log('Requesting... ' + url, 'Request');
    return next.handle().pipe(
      map((data) => {
        const keep = this.reflector.get<boolean>(
          TRANSFORM_KEEP_KEY_METADATA,
          context.getHandler(),
        );
        if (keep || data instanceof Result) {
          return data;
        } else {
          return Result.success('success', data);
        }
      }),
    );
  }
}
