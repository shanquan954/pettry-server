import { Inject, Injectable } from '@nestjs/common';
import { clc } from '@nestjs/common/utils/cli-colors.util';
import process from 'process';
import { Logger, LoggerOptions, LogLevel } from 'typeorm';
import winston from 'winston';
import WinstonDailyRotateFile from 'winston-daily-rotate-file';
import { MODULE_OPTIONS_TOKEN } from './logger.configure';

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

  constructor(
    @Inject(MODULE_OPTIONS_TOKEN)
    private readonly options: LoggerOptions,
  ) {
    this.logger = winston.createLogger({
      level: process.env.LOG_LEVEL || 'info',
      format: winston.format.combine(
        winston.format.ms(),
        winston.format.timestamp({ format: 'YYYY/MM/DD HH:mm:ss' }),
        winston.format.json(),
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

  /**
   * Logs query and parameters used in it.
   */
  logQuery(query: string, parameters?: any[]) {
    if (this.logCondition('query')) {
      const sql = this.genSqlString(query, parameters);
      this.logger.verbose('[QUERY]: ' + sql);
    }
  }

  /**
   * Logs query that is failed.
   */
  logQueryError(error: string | Error, query: string, parameters?: any[]) {
    if (this.logCondition('error')) {
      const sql = this.genSqlString(query, parameters);
      this.logger.error([`[FAILED QUERY]: ${sql}`, `[QUERY ERROR]: ${error}`]);
    }
  }

  /**
   * Logs query that is slow.
   */
  logQuerySlow(time: number, query: string, parameters?: any[]) {
    const sql = this.genSqlString(query, parameters);
    this.logger.warn(`[SLOW QUERY: ${time} ms]: ` + sql);
  }

  /**
   * Logs events from the schema build process.
   */
  logSchemaBuild(message: string) {
    if (this.logCondition('schema')) {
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
        if (this.logCondition('log')) this.logger.verbose('[LOG]: ' + message);
        break;
      case 'info':
        if (this.logCondition('info')) this.logger.info('[INFO]: ' + message);
        break;
      case 'warn':
        if (this.logCondition('warn')) this.logger.warn('[WARN]: ' + message);
        break;
    }
  }

  /**
   * 获取日志格式函数
   * @private
   */
  private readonly loggerFormat = winston.format.printf((info) => {
    return `${this.color(info.level, '[Nest]')} ${process.pid} - ${
      info.timestamp as string
    } ${this.color(info.level, info.level.toUpperCase())} [${clc.yellow(
      TypeormLoggerService.name,
    )}]  ${clc.cyanBright(info.message as string)} ${clc.yellow(info.ms as string)} `;
  });

  /**
   * 获取文件传输配置
   * @private
   */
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

    const onlyWarn = winston.format((info) => {
      return info.level === 'warn' ? info : false;
    });

    const slowTransport = new WinstonDailyRotateFile(
      Object.assign(transportConfig, {
        dirname: 'logs/sql-slow',
        level: 'warn',
        format: winston.format.combine(onlyWarn()),
      }),
    );

    const errorTransport = new WinstonDailyRotateFile(
      Object.assign(transportConfig, {
        dirname: 'logs/sql-error',
        level: 'error',
      }),
    );

    return [slowTransport, errorTransport];
  }

  /**
   * 判断是否需要打印日志
   * @param level
   * @private
   */
  private logCondition(level: LogLevel) {
    return (
      this.options === 'all' ||
      this.options === true ||
      (Array.isArray(this.options) && this.options.indexOf(level) !== -1)
    );
  }

  /**
   * 将参数转换为字符串
   * @param parameters
   * @protected
   */
  protected stringifyParams(parameters: any[]) {
    try {
      return JSON.stringify(parameters);
    } catch (error) {
      // most probably circular objects in parameters
      return parameters;
    }
  }

  /**
   * 根据参数生成sql语句
   * @param query
   * @param parameters
   * @private
   */
  private genSqlString(query: string, parameters?: any[]) {
    return (
      query +
      (parameters?.length
        ? ' -- PARAMETERS: ' + this.stringifyParams(parameters)
        : '')
    );
  }
}
