import { Logger, LoggerOptions } from 'typeorm';
import winston from 'winston';
import { Inject, Injectable } from '@nestjs/common';
import WinstonDailyRotateFile from 'winston-daily-rotate-file';
import { ConfigModuleOptions, MODULE_OPTIONS_TOKEN } from './logger.configure';
import process from 'process';
import { clc } from '@nestjs/common/utils/cli-colors.util';

@Injectable()
export class TypeormLoggerService implements Logger {
  private readonly logger: winston.Logger;

  private readonly colors = {
    error: 'red',
    warn: 'yellow',
    info: 'green',
    debug: 'blue',
    verbose: 'green',
  };

  private color(level: string, message: string) {
    return clc[this.colors[level]](message);
  }

  private readonly options: LoggerOptions = this.moduleOptions.options;

  constructor(
    @Inject(MODULE_OPTIONS_TOKEN)
    private readonly moduleOptions: ConfigModuleOptions,
  ) {
    const transportConfig: WinstonDailyRotateFile.DailyRotateFileTransportOptions =
      {
        filename: 'logs/%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        zippedArchive: true,
        maxSize: '20m',
        maxFiles: '14d',
        format: winston.format.json(),
      };

    const slowTransport = new WinstonDailyRotateFile(
      Object.assign(transportConfig, {
        level: 'warn',
        dirname: 'logs/sql-slow',
        format: winston.format((info) => {
          return info.level === 'warn' ? info : false;
        }),
      }),
    );

    const errorTransport = new WinstonDailyRotateFile(
      Object.assign(transportConfig, {
        dirname: 'logs/sql-error',
        level: 'error',
      }),
    );

    this.logger = winston.createLogger({
      format: winston.format.combine(
        winston.format.ms(),
        winston.format.timestamp({ format: 'YYYY/MM/DD HH:mm:ss' }),
        winston.format.json(),
      ),
      transports: [slowTransport, errorTransport],
    });

    const customFormat = winston.format.printf((info) => {
      return `${this.color(info.level, '[Nest]')} ${process.pid} - ${
        info.timestamp
      } ${this.color(info.level, info.level.toUpperCase())} [${clc.yellow(
        TypeormLoggerService.name,
      )}]  ${clc.cyanBright(info.message)} ${clc.yellow(info.ms)} `;
    });

    if (process.env.NODE_ENV === 'development') {
      this.logger.add(
        new winston.transports.Console({
          level: 'verbose',
          format: winston.format.combine(customFormat),
        }),
      );
    }
  }

  /**
   * Logs query and parameters used in it.
   */
  logQuery(query: string, parameters?: any[]) {
    if (
      this.options === 'all' ||
      this.options === true ||
      (Array.isArray(this.options) && this.options.indexOf('query') !== -1)
    ) {
      const sql =
        query +
        (parameters?.length
          ? ' -- PARAMETERS: ' + this.stringifyParams(parameters)
          : '');
      this.logger.verbose('[QUERY]: ' + sql);
    }
  }

  /**
   * Logs query that is failed.
   */
  logQueryError(error: string | Error, query: string, parameters?: any[]) {
    if (
      this.options === 'all' ||
      this.options === true ||
      (Array.isArray(this.options) && this.options.indexOf('error') !== -1)
    ) {
      const sql =
        query +
        (parameters?.length
          ? ' -- PARAMETERS: ' + this.stringifyParams(parameters)
          : '');
      this.logger.error([`[FAILED QUERY]: ${sql}`, `[QUERY ERROR]: ${error}`]);
    }
  }

  /**
   * Logs query that is slow.
   */
  logQuerySlow(time: number, query: string, parameters?: any[]) {
    const sql =
      query +
      (parameters?.length
        ? ' -- PARAMETERS: ' + this.stringifyParams(parameters)
        : '');
    this.logger.warn(`[SLOW QUERY: ${time} ms]: ` + sql);
  }

  /**
   * Logs events from the schema build process.
   */
  logSchemaBuild(message: string) {
    if (
      this.options === 'all' ||
      (Array.isArray(this.options) && this.options.indexOf('schema') !== -1)
    ) {
      this.logger.verbose(message);
    }
  }

  /**
   * Logs events from the migrations run process.
   */
  logMigration(message: string) {
    this.logger.verbose(message);
  }

  /**
   * Perform logging using given logger, or by default to the console.
   * Log has its own level and message.
   */
  log(level: 'log' | 'info' | 'warn', message: any) {
    switch (level) {
      case 'log':
        if (
          this.options === 'all' ||
          (Array.isArray(this.options) && this.options.indexOf('log') !== -1)
        )
          this.logger.verbose('[LOG]: ' + message);
        break;
      case 'info':
        if (
          this.options === 'all' ||
          (Array.isArray(this.options) && this.options.indexOf('info') !== -1)
        )
          this.logger.info('[INFO]: ' + message);
        break;
      case 'warn':
        if (
          this.options === 'all' ||
          (Array.isArray(this.options) && this.options.indexOf('warn') !== -1)
        )
          this.logger.warn('[WARN]: ' + message);
        break;
    }
  }

  /**
   * Converts parameters to a string.
   * Sometimes parameters can have circular objects and therefor we are handle this case too.
   */
  protected stringifyParams(parameters: any[]) {
    try {
      return JSON.stringify(parameters);
    } catch (error) {
      // most probably circular objects in parameters
      return parameters;
    }
  }
}
