import { SetMetadata } from '@nestjs/common';

export interface MenuOptions {
  permission: string;
  name: string;
}

export const MENU_PERMISSION = Symbol('MENU_PERMISSION');

export const MenuPermission = (
  menuOptions: MenuOptions | string,
  name?: string,
) => {
  if (typeof menuOptions === 'string') {
    return SetMetadata(MENU_PERMISSION, {
      permission: menuOptions,
      name,
    } as MenuOptions);
  }
  return SetMetadata(MENU_PERMISSION, menuOptions);
};
