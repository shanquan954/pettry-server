import {
  createParamDecorator,
  ExecutionContext,
  SetMetadata,
} from '@nestjs/common';

export const PUBLIC = Symbol('Public');
export const Public = () => SetMetadata(PUBLIC, true);

export const NOPERMISSION = Symbol('NoPermission');
export const NoPermission = () => SetMetadata(NOPERMISSION, true);

export const REQUEST_USER = Symbol('REQUEST_USER');
export const CurrentUser = createParamDecorator(
  (data, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request[REQUEST_USER];
    return data ? user?.[data] : user;
  },
);

export interface PermissionOptions {
  permission: string;
  name: string;
}

export const PERMISSIONS = Symbol('PERMISSIONS');

export const Permission = (
  permissionOptions: PermissionOptions | string,
  name?: string,
) => {
  if (typeof permissionOptions === 'string') {
    return SetMetadata(PERMISSIONS, {
      permission: permissionOptions,
      name,
    } as PermissionOptions);
  }
  return SetMetadata(PERMISSIONS, permissionOptions);
};
