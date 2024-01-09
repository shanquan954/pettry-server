import { applyDecorators, Type } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { PaginatedResult, Result } from '../dto/result.res.dto';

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
    ApiBadRequestResponse({ type: Result }),
    ApiForbiddenResponse({ type: Result }),
  );

export const ApiOkResponsePaginated = <DataDto extends Type<unknown>>(
  dataDto: DataDto,
) =>
  ApiResponsePage(
    dataDto,
    Result<PaginatedResult<DataDto>>,
    PaginatedResult<DataDto>,
  );

export const ApiOkDataResponse = <DataDto extends Type<unknown>>(
  dataDto?: DataDto,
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
                $ref: dataDto ? getSchemaPath(dataDto) : undefined,
                additionalProperties: false,
                nullable: true,
              },
              {
                type: 'array',
                nullable: true,
                items: {
                  $ref: dataDto ? getSchemaPath(dataDto) : undefined,
                },
              },
            ],
          },
          code: {
            type: 'number',
            example: 1,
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
    ApiBadRequestResponse({ type: Result, description: '请求参数错误' }),
    ApiNotFoundResponse({ type: Result, description: '资源不存在' }),
    ApiForbiddenResponse({ type: Result, description: '没有权限' }),
    ApiUnauthorizedResponse({ type: Result, description: '未登录' }),
    ApiInternalServerErrorResponse({ type: Result, description: '服务器错误' }),
  );

export const ApiCreateDataResponse = <DataDto extends Type<unknown>>(
  dataDto: DataDto,
) =>
  applyDecorators(
    ApiExtraModels(dataDto),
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
            example: 1,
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
    ApiBadRequestResponse({ type: Result, description: '请求参数错误' }),
    ApiNotFoundResponse({ type: Result, description: '资源不存在' }),
    ApiForbiddenResponse({ type: Result, description: '没有权限' }),
    ApiUnauthorizedResponse({ type: Result, description: '未登录' }),
    ApiInternalServerErrorResponse({ type: Result, description: '服务器错误' }),
  );
