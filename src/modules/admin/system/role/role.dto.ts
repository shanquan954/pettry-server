import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import { IsInt, IsOptional } from 'class-validator';
import { Role } from './role.entity';


export class CreateRoleDto extends PartialType(OmitType(Role, ['menus', 'users', 'id'])) {
  @ApiProperty({ type: [Number], description: '菜单权限' })
  @IsInt({ each: true, message: '菜单权限数组元素必须为数字类型' })
  menus: number[];
}

export class RoleListDto extends PartialType(OmitType(Role, ['menus', 'users',])) {
  @ApiProperty({ type: [Number], description: '菜单权限' })
  menus: number[];
}

export class UpdateRoleDto extends PartialType(OmitType(Role, ['menus', 'users', 'id'])) {
  @ApiProperty({ type: [Number], description: '菜单权限' })
  @IsInt({ each: true, message: '菜单权限数组元素必须为数字类型' })
  @IsOptional()
  menus: number[];
}
