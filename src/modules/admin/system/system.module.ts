import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../../../entities/admin/user.entity';
import { UsersService } from './user/users.service';
import { UsersController } from './user/users.controller';
import { Menu } from '../../../entities/admin/menu.entity';
import { Role } from '../../../entities/admin/role.entity';
import { RoleService } from './role/role.service';
import { RoleController } from './role/role.controller';
import { MenuService } from './menu/menu.service';
import { MenuController } from './menu/menu.controller';

@Module({
  imports: [TypeOrmModule.forFeature([User, Role, Menu])],
  providers: [UsersService, RoleService, MenuService],
  controllers: [UsersController, RoleController, MenuController],
  exports: [UsersService, RoleService, MenuService, TypeOrmModule],
})
export class SystemModule {}
