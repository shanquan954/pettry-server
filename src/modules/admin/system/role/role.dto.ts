import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

class RoleDto {
  @ApiProperty()
  @IsNotEmpty({ message: '角色名称不能为空' })
  name: string;
  @ApiProperty()
  @IsNotEmpty({ message: '角色标签不能为空' })
  label: string;
  @ApiProperty({ type: [Number], description: '菜单权限' })
  menus: number[];
}

export class CreateRoleDto extends RoleDto {}

export class UpdateRoleDto extends PartialType(RoleDto) {}
