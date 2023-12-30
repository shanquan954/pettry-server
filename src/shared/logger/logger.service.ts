import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';
import winston from 'winston';
import WinstonDailyRotateFile from 'winston-daily-rotate-file';
import * as process from 'process';
import { clc } from '@nestjs/common/utils/cli-colors.util';
import { SPLAT } from 'triple-beam';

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
    const customFormat = winston.format.printf((info) => {
      const context = info[SPLAT][0];
      return `${this.color(info.level, '[Nest]')} ${process.pid} - ${
        info.timestamp
      } ${this.color(info.level, info.level.toUpperCase())} [${clc.yellow(
        context,
      )}]  ${this.color(info.level, info.message)} ${clc.yellow(info.ms)} `;
    });

    const transportConfig: WinstonDailyRotateFile.DailyRotateFileTransportOptions =
      {
        filename: 'logs/%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        zippedArchive: true,
        maxSize: '20m',
        maxFiles: '14d',
        format: winston.format.json(),
      };

    const combineTransport = new WinstonDailyRotateFile(
      Object.assign(transportConfig, {
        dirname: 'logs/combine',
      }),
    );

    const errorTransport = new WinstonDailyRotateFile(
      Object.assign(transportConfig, {
        dirname: 'logs/error',
        level: 'error',
      }),
    );

    winston.addColors(this.colors);

    this.logger = winston.createLogger({
      level: process.env.NODE_ENV === 'production' ? 'error' : 'info',
      levels: {
        error: 1,
        warn: 2,
        info: 3,
        debug: 4,
        verbose: 5,
      },
      format: winston.format.combine(
        winston.format.timestamp({ format: 'YYYY/MM/DD HH:mm:ss' }),
        winston.format.ms(),
      ),
      transports: [combineTransport, errorTransport],
    });

    if (process.env.NODE_ENV === 'development') {
      this.logger.add(
        new winston.transports.Console({
          format: winston.format.combine(customFormat),
        }),
      );
    }
  }

  log(message: any, ...optionalParams: any[]) {
    this.logger.log('info', message, ...optionalParams);
  }
  error(message: any, ...optionalParams: any[]) {
    this.logger.error(message, ...optionalParams);
  }
  warn(message: any, ...optionalParams: any[]) {
    this.logger.warn(message, ...optionalParams);
  }
  debug?(message: any, ...optionalParams: any[]) {
    this.logger.debug(message, ...optionalParams);
  }
  verbose?(message: any, ...optionalParams: any[]) {
    this.logger.verbose(message, ...optionalParams);
  }
}
