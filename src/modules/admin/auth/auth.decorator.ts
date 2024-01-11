import {
  createParamDecorator,
  ExecutionContext,
  SetMetadata,
} from '@nestjs/common';
import { JwtPayload } from './auth.interface';

export const PUBLIC = Symbol('Public');
export const Public = () => SetMetadata(PUBLIC, true);

export const NOPERMISSION = Symbol('NoPermission');
export const NoPermission = () => SetMetadata(NOPERMISSION, true);

export const REQUEST_USER = Symbol('REQUEST_USER');
export const CurrentUser = createParamDecorator<
  keyof JwtPayload,
  ExecutionContext,
  JwtPayload
>((attribute: keyof JwtPayload, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest();
  return request[REQUEST_USER];
});
