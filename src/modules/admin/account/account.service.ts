import { Injectable } from '@nestjs/common';
import { MenuService } from '../system/menu/menu.service';
import { UsersService } from '../system/user/users.service';
import { UpdateAccountDto } from './account.dto';
import { UpdateUserDto } from '../system/user/user.dto';

interface MenuItem {
  permission?: string;
  children?: MenuItem[];
}

@Injectable()
export class AccountService {
  constructor(
    private readonly userService: UsersService,
    private readonly menuService: MenuService,
  ) { }

  async findAll(authCodes: string[]) {
    const routers = await this.menuService.getRouters(authCodes);
    if (routers.length === 0) {
      return [];
    }
    return routers.map(item => this.menuService.routerFormat(item));
  }

  profile(sub: number) {
    return this.userService.findOne(sub);
  }

  update(sub: number, updateAccountDto: UpdateUserDto) {
    return this.userService.update(sub, updateAccountDto);
  }

  authCode(sub: number) {
    return this.userService.findUserAuthCode(sub);
  }

  verifyPassword(sub: number, password: string) {
    return this.userService.verifyPassword(sub, password);
  }

  changePassword(sub: number, oldPassword: string, newPassword: string) {
    return this.userService.changePassword(sub, oldPassword, newPassword);
  }
}
