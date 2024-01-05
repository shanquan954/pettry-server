import { ApiProperty } from '@nestjs/swagger';

export class Result<T> {
  @ApiProperty({ default: null, nullable: true })
  data: T;
  @ApiProperty()
  code: number;
  @ApiProperty()
  message: string;
  @ApiProperty()
  timestamp: number;

  constructor(message: string, data: T, code: number) {
    this.code = code;
    this.data = data;
    this.message = message;
    this.timestamp = Date.now();
  }

  static success<T>(message: string = 'success', data: T = null) {
    return new Result(message, data, 1);
  }

  static error<T>(message: string = 'error', data: T = null) {
    return new Result(message, data, 0);
  }
}

export class Pagination {
  @ApiProperty()
  total: number;
  @ApiProperty()
  page: number;
  @ApiProperty()
  size: number;
}

export class PaginatedResult<T> {
  @ApiProperty({ type: [Object] })
  list: Array<T>;
  @ApiProperty()
  pagination: Pagination;
}
