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

@Injectable()
export class HttpInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<any> | Promise<Observable<any>> {
    // 在执行next.handle()之前，我们可以在这里做一些事情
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
