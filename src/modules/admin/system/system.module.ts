import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MenuController } from './menu/menu.controller';
import { Menu } from './menu/menu.entity';
import { MenuService } from './menu/menu.service';
import { RoleController } from './role/role.controller';
import { Role } from './role/role.entity';
import { RoleService } from './role/role.service';
import { User } from './user/user.entity';
import { UsersController } from './user/users.controller';
import { UsersService } from './user/users.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, Role, Menu])],
  providers: [UsersService, RoleService, MenuService],
  controllers: [UsersController, RoleController, MenuController],
  exports: [UsersService, RoleService, MenuService, TypeOrmModule],
})
export class SystemModule { }
