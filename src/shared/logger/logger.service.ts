import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';
import { clc } from '@nestjs/common/utils/cli-colors.util';
import * as process from 'process';
import { SPLAT } from 'triple-beam';
import winston from 'winston';
import WinstonDailyRotateFile from 'winston-daily-rotate-file';

@Injectable()
export class LoggerService implements NestLoggerService {
  private readonly logger: winston.Logger;

  private readonly colors = {
    error: 'red',
    warn: 'yellow',
    info: 'green',
    debug: 'blue',
    verbose: 'magenta',
  };

  private color(level: string, message: string) {
    return clc[this.colors[level]](message);
  }

  constructor() {
    winston.addColors(this.colors);

    this.logger = winston.createLogger({
      level: process.env.LOG_LEVEL || 'info',
      levels: winston.config.npm.levels,
      format: winston.format.combine(
        winston.format.timestamp({ format: 'YYYY/MM/DD HH:mm:ss' }),
        winston.format.ms(),
      ),
      transports: [...this.getFileTransports()],
    });

    if (process.env.NODE_ENV === 'development') {
      this.logger.add(
        new winston.transports.Console({
          format: winston.format.combine(this.loggerFormat),
        }),
      );
    }
  }

  log(message: any, context?: string, ...optionalParams: any[]) {
    this.logger.log('info', message, context, ...optionalParams);
  }

  error(message: any, context?: string, ...optionalParams: any[]) {
    this.logger.error(message, context, ...optionalParams);
  }

  warn(message: any, context?: string, ...optionalParams: any[]) {
    this.logger.warn(message, context, ...optionalParams);
  }

  debug?(message: any, context?: string, ...optionalParams: any[]) {
    this.logger.debug(message, context, ...optionalParams);
  }

  verbose?(message: any, context?: string, ...optionalParams: any[]) {
    this.logger.verbose(message, context, ...optionalParams);
  }

  private getFileTransports() {
    const transportConfig: WinstonDailyRotateFile.DailyRotateFileTransportOptions =
    {
      filename: '%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d',
      format: winston.format.json(),
    };

    const combineTransport = new WinstonDailyRotateFile({
      ...transportConfig,
      dirname: 'logs/combine'
    });

    const errorTransport = new WinstonDailyRotateFile({
      ...transportConfig,
      dirname: 'logs/error',
      level: 'error',
    });

    return [combineTransport, errorTransport];
  }

  private readonly loggerFormat = winston.format.printf((info) => {
    const splat = info[SPLAT] as any[] | undefined;
    const context = splat && splat.length > 0 ? splat[0] : '';
    const timestamp = (info.timestamp as string) || '';
    const level = this.color(info.level, (info.level || '').toString().toUpperCase());
    const contextStr = clc.yellow(context);
    const message = this.color(info.level, (info.message as string) || '');
    const ms = clc.yellow((info.ms as string) || '');

    return `${this.color(info.level, '[Nest]')} ${process.pid} - ${timestamp} ${level} [${contextStr}] ${message} ${ms}`;
  });
}
