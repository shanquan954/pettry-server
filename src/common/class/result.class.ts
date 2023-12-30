import {
  ApiExtraModels,
  ApiOkResponse,
  ApiProperty,
  getSchemaPath,
} from '@nestjs/swagger';
import { applyDecorators, Type } from '@nestjs/common';

export class Result<T> {
  @ApiProperty({ default: null })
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

export const ApiResponse = <
  DataDto extends Type<unknown>,
  WrapperDataDto extends Type<unknown>,
>(
  dataDto: DataDto,
  wrapperDataDto: WrapperDataDto,
) =>
  applyDecorators(
    ApiExtraModels(wrapperDataDto, dataDto),
    ApiOkResponse({
      schema: {
        allOf: [
          { $ref: getSchemaPath(wrapperDataDto) },
          {
            properties: {
              data: {
                $ref: getSchemaPath(dataDto),
              },
            },
          },
        ],
      },
    }),
  );

export const ApiResponsePage = <
  DataDto extends Type<unknown>,
  WrapperDataDto extends Type<unknown>,
  WrapperPaginationDataDto extends Type<unknown>,
>(
  dataDto: DataDto,
  wrapperDataDto: WrapperDataDto,
  wrapperPaginationDataDto: WrapperPaginationDataDto,
) =>
  applyDecorators(
    ApiExtraModels(wrapperDataDto, dataDto, wrapperPaginationDataDto),
    ApiOkResponse({
      schema: {
        allOf: [
          { $ref: getSchemaPath(wrapperDataDto) },
          {
            properties: {
              data: { $ref: getSchemaPath(wrapperPaginationDataDto) },
            },
          },
          {
            properties: {
              data: {
                properties: {
                  list: {
                    type: 'array',
                    items: { $ref: getSchemaPath(dataDto) },
                  },
                },
              },
            },
          },
        ],
      },
    }),
  );

export const ApiOkResponseData = <DataDto extends Type<unknown>>(
  dataDto: DataDto,
) => ApiResponse(dataDto, Result);

export const ApiOkResponsePaginated = <DataDto extends Type<unknown>>(
  dataDto: DataDto,
) =>
  ApiResponsePage(
    dataDto,
    Result<PaginatedResult<DataDto>>,
    PaginatedResult<DataDto>,
  );
