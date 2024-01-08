import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  MinLength,
} from 'class-validator';
import { MenuType } from './menu.enum';

export class MenuDto {
  @ApiProperty({ required: false, default: 0, description: '父级菜单ID' })
  @IsInt({ message: '父级菜单必须为数字类型' })
  parentId?: number;
  @ApiProperty({ description: '菜单名称' })
  @IsNotEmpty({ message: '菜单名称不能为空' })
  @IsString({ message: '菜单名称必须为字符类型' })
  @MinLength(2, { message: '菜单名称长度不能小于2' })
  name: string;
  @ApiProperty({ description: '权限标识' })
  @IsNotEmpty({ message: '权限标识不能为空' })
  @IsString({ message: '权限标识必须为字符类型' })
  @MinLength(2, { message: '权限标识长度不能小于2' })
  permission: string;
  @ApiProperty({
    type: 'enum',
    enum: MenuType,
    description: '0: 目录 1: 菜单 2: 操作',
  })
  @IsEnum(MenuType, { message: '菜单类型错误' })
  @IsNotEmpty()
  type: number;
  @ApiProperty({ required: false, description: '图标' })
  icon?: string;
  @ApiProperty({ description: '菜单路径' })
  path: string;
  @ApiProperty({ required: false, default: true, description: '是否显示' })
  display: boolean;
  @ApiProperty({ required: false, default: 'id', description: '排序' })
  order: number;
  @ApiProperty({ required: false, default: false, description: '是否隐藏菜单' })
  hideMenu?: boolean;
}

export class CreateMenuDto extends MenuDto {}
export class UpdateMenuDto extends PartialType(MenuDto) {}
