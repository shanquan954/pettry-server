import { applyDecorators, Type } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiOkResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { PaginatedResult, Result } from '../dto/result.res.dto';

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
      status: '2XX',
      schema: {
        type: 'object',
        properties: {
          data: {
            anyOf: [
              {
                type: 'object',
                $ref: getSchemaPath(dataDto),
                additionalProperties: false,
              },
              {
                type: 'array',
                items: {
                  $ref: getSchemaPath(dataDto),
                },
              },
            ],
          },
          code: {
            type: 'number',
          },
          message: {
            type: 'string',
          },
          timestamp: {
            type: 'number',
          },
        },
        required: ['data', 'code', 'message', 'timestamp'],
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

export const ApiOkDataResponse = <DataDto extends Type<unknown>>(
  dataDto: DataDto,
) =>
  applyDecorators(
    ApiOkResponse({
      schema: {
        type: 'object',
        properties: {
          data: {
            anyOf: [
              {
                type: 'object',
                $ref: getSchemaPath(dataDto),
                additionalProperties: false,
                nullable: true,
              },
              {
                type: 'array',
                nullable: true,
                items: {
                  $ref: getSchemaPath(dataDto),
                },
              },
            ],
          },
          code: {
            type: 'number',
          },
          message: {
            type: 'string',
          },
          timestamp: {
            type: 'number',
          },
        },
        required: ['data', 'code', 'message', 'timestamp'],
      },
    }),
    ApiBadRequestResponse({ type: Result }),
  );

export const ApiCreateDataResponse = <DataDto extends Type<unknown>>(
  dataDto: DataDto,
) =>
  applyDecorators(
    ApiCreatedResponse({
      schema: {
        type: 'object',
        properties: {
          data: {
            anyOf: [
              {
                type: 'object',
                $ref: getSchemaPath(dataDto),
                additionalProperties: false,
                nullable: true,
              },
              {
                type: 'array',
                nullable: true,
                items: {
                  $ref: getSchemaPath(dataDto),
                },
              },
            ],
          },
          code: {
            type: 'number',
          },
          message: {
            type: 'string',
          },
          timestamp: {
            type: 'number',
          },
        },
        required: ['data', 'code', 'message', 'timestamp'],
      },
    }),
    ApiBadRequestResponse({ type: Result }),
  );
