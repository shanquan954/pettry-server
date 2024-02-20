import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Result } from '../dto/result.res.dto';
import * as process from 'process';
import { LoggerService } from '../../shared/logger/logger.service';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: LoggerService) {}

  catch(exception: any, host: ArgumentsHost) {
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
      this.logger.error(exception.message, exception.name);
    }
    const response = httpArgumentsHost.getResponse();
    response.status(status).json(Result.error(message));
  }
}
