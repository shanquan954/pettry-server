import { applyDecorators, Type } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiForbiddenResponse,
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
    ApiNotFoundResponse({ type: Result }),
    ApiForbiddenResponse({ type: Result }),
    ApiUnauthorizedResponse({ type: Result }),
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
    ApiNotFoundResponse({ type: Result }),
    ApiForbiddenResponse({ type: Result }),
    ApiUnauthorizedResponse({ type: Result }),
  );
