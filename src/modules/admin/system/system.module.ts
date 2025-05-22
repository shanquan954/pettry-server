import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigController } from '../common/config/config.controller';
import { Config } from '../common/config/config.entity';
import { ConfigService } from '../common/config/config.service';
import { DeptController } from './dept/dept.controller';
import { Dept } from './dept/dept.entity';
import { DeptService } from './dept/dept.service';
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
  imports: [TypeOrmModule.forFeature([User, Role, Menu, Dept])],
  providers: [UsersService, RoleService, MenuService, DeptService],
  controllers: [UsersController, RoleController, MenuController, DeptController],
  exports: [UsersService, RoleService, MenuService, DeptService, TypeOrmModule],
})
export class SystemModule { }
