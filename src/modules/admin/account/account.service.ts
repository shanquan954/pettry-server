import { Injectable } from '@nestjs/common';
import { UsersService } from '../system/user/users.service';
import { UpdateUserDto } from '../system/user/user.dto';

@Injectable()
export class AccountService {
  constructor(private readonly userService: UsersService) {}

  profile(sub: number) {
    return this.userService.findOne(sub);
  }

  update(sub: number, updateUserDto: UpdateUserDto) {
    return this.userService.update(sub, updateUserDto);
  }

  permission(sub: number) {
    return this.userService.findUserPermission(sub);
  }

  changePassword(sub: number, oldPassword: string, newPassword: string) {
    return this.userService.changePassword(sub, oldPassword, newPassword);
  }
}
