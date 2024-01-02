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
export const CurrentUser = createParamDecorator(
  (attribute: keyof JwtPayload, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const payload = request[REQUEST_USER];
    return attribute ? payload?.[attribute] : payload;
  },
);
