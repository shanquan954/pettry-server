import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsArray, IsInt, IsNotEmpty } from 'class-validator';

class RoleDto {
  @ApiProperty({ description: '角色名称' })
  @IsNotEmpty({ message: '角色名称不能为空' })
  name: string;
  @ApiProperty({ description: '角色标签' })
  @IsNotEmpty({ message: '角色标签不能为空' })
  label: string;
  @ApiProperty({ type: [Number], description: '菜单权限' })
  @IsArray({ message: '菜单权限必须为数组类型' })
  @IsInt({ each: true, message: '菜单权限数组元素必须为数字类型' })
  menus: number[];
}

export class CreateRoleDto extends RoleDto {}

export class UpdateRoleDto extends PartialType(RoleDto) {}
