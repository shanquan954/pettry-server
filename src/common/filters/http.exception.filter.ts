import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import * as process from 'process';
import { LoggerService } from '../../shared/logger/logger.service';
import { Result } from '../dto/result.res.dto';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: LoggerService) { }

  catch(exception: Error | HttpException, host: ArgumentsHost) {
    const httpArgumentsHost = host.switchToHttp();
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    let message = '服务器异常，请稍后再试';
    if (process.env.NODE_ENV === 'development' || status < 500) {
      message = exception.message;
    }
    if (status >= 500) {
      this.logger.error(
        exception.stack || exception.message,  // 优先打印堆栈，堆栈不存在就打印信息
        exception.name
      );
    }
    const response = httpArgumentsHost.getResponse();
    response.status(status).json(Result.error(message));
  }
}
