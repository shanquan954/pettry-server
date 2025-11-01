import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, map } from 'rxjs';
import { LoggerService } from '../../shared/logger/logger.service';
import { TRANSFORM_KEEP_KEY_METADATA } from '../decorators/keep.decorator';
import { Result } from '../dto/result.res.dto';

@Injectable()
export class HttpInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly loggerService: LoggerService,
  ) { }

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<any> | Promise<Observable<any>> {
    const url = context.switchToHttp().getRequest().url;
    const method = context.switchToHttp().getRequest().method;
    // 在执行next.handle()之前，我们可以在这里做一些事情
    this.loggerService.log(`Requesting... ${method} ${url}`, HttpInterceptor.name);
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
