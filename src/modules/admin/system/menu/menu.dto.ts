import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  Min,
  IsEnum,
  IsBoolean,
  IsArray,
  ValidateIf
} from 'class-validator';
import { MenuType } from './menu.enum';

export class MenuDto {
  @ApiProperty({ description: '菜单ID' })
  @IsOptional()
  @IsInt({ message: '菜单ID必须是整数' })
  @Min(1, { message: '菜单ID必须大于0' })
  @Type(() => Number)
  id?: number;

  @ApiProperty({ description: '路由名称' })
  @IsNotEmpty({ message: '路由名称不能为空' })
  @IsString({ message: '路由名称必须是字符串' })
  name: string;

  @ApiProperty({ description: '权限标识' })
  @IsNotEmpty({ message: '权限标识不能为空' })
  @IsString({ message: '权限标识必须是字符串' })
  authCode: string;

  @ApiProperty({ enum: MenuType, description: '菜单类型' })
  @IsNotEmpty({ message: '菜单类型不能为空' })
  @IsEnum(MenuType, { message: '无效的菜单类型' })
  type: MenuType;

  @ApiProperty({ description: '菜单路径' })
  @IsOptional()
  @IsString({ message: '菜单路径必须是字符串' })
  path?: string;

  @ApiProperty({ description: '组件' })
  @ValidateIf(o => o.type === MenuType.MENU)
  @IsNotEmpty({ message: '组件不能为空' })
  @IsString({ message: '组件必须是字符串' })
  component: string;

  @ApiProperty({ description: '排序', default: 0 })
  @IsOptional()
  @IsInt({ message: '排序值必须是整数' })
  @Min(0, { message: '排序值不能小于0' })
  @Type(() => Number)
  order: number = 0;

  @ApiProperty({ description: '状态', default: 1 })
  @IsOptional()
  @IsInt({ message: '状态值必须是整数' })
  @Min(0, { message: '状态值不能小于0' })
  @Type(() => Number)
  status: number = 1;

  @ApiProperty({ description: '父级菜单ID', minimum: 0 })
  @IsOptional()
  @IsInt({ message: '父级菜单ID必须是整数' })
  @Min(0, { message: '父级菜单ID不能小于0' })
  @Type(() => Number)
  parentId?: number;

  @ApiProperty({ description: '菜单标题' })
  @IsOptional()
  @IsString({ message: '菜单标题必须是字符串' })
  metaTitle?: string;

  @ApiProperty({ description: '菜单图标' })
  @IsOptional()
  @IsString({ message: '菜单图标必须是字符串' })
  metaIcon?: string;

  @ApiProperty({ description: '激活状态图标' })
  @IsOptional()
  @IsString({ message: '激活状态图标必须是字符串' })
  metaActiveIcon?: string;

  @ApiProperty({ description: '是否固定标签页' })
  @IsOptional()
  @IsBoolean({ message: '固定标签页必须是布尔值' })
  @Type(() => Boolean)
  metaAffixTab?: boolean;

  @ApiProperty({ description: '固定标签页排序' })
  @IsOptional()
  @IsInt({ message: '固定标签页排序必须是整数' })
  @Min(0, { message: '固定标签页排序不能小于0' })
  @Type(() => Number)
  metaAffixTabOrder?: number;

  @ApiProperty({ description: '特定角色访问', type: [String] })
  @IsOptional()
  @IsArray({ message: '特定角色访问必须是数组' })
  @IsString({ each: true, message: '特定角色必须是字符串' })
  metaAuthority?: string[];

  @ApiProperty({ description: '徽标' })
  @IsOptional()
  @IsString({ message: '徽标必须是字符串' })
  metaBadge?: string;

  @ApiProperty({ description: '徽标类型' })
  @IsOptional()
  @IsString({ message: '徽标类型必须是字符串' })
  metaBadgeType?: string;

  @ApiProperty({ description: '徽标样式' })
  @IsOptional()
  @IsString({ message: '徽标样式必须是字符串' })
  metaBadgeVariants?: string;

  @ApiProperty({ description: '是否隐藏子菜单' })
  @IsOptional()
  @IsBoolean({ message: '隐藏子菜单必须是布尔值' })
  @Type(() => Boolean)
  metaHideChildrenInMenu?: boolean;

  @ApiProperty({ description: '是否在面包屑中隐藏' })
  @IsOptional()
  @IsBoolean({ message: '面包屑隐藏必须是布尔值' })
  @Type(() => Boolean)
  metaHideInBreadcrumb?: boolean;

  @ApiProperty({ description: '是否在菜单中隐藏' })
  @IsOptional()
  @IsBoolean({ message: '菜单隐藏必须是布尔值' })
  @Type(() => Boolean)
  metaHideInMenu?: boolean;

  @ApiProperty({ description: '是否在标签页中隐藏' })
  @IsOptional()
  @IsBoolean({ message: '标签页隐藏必须是布尔值' })
  @Type(() => Boolean)
  metaHideInTab?: boolean;

  @ApiProperty({ description: 'iframe 地址' })
  @IsOptional()
  @IsString({ message: 'iframe地址必须是字符串' })
  metaIframeSrc?: string;

  @ApiProperty({ description: '是否忽略权限' })
  @IsOptional()
  @IsBoolean({ message: '忽略权限必须是布尔值' })
  @Type(() => Boolean)
  metaIgnoreAccess?: boolean;

  @ApiProperty({ description: '是否开启缓存' })
  @IsOptional()
  @IsBoolean({ message: '开启缓存必须是布尔值' })
  @Type(() => Boolean)
  metaKeepAlive?: boolean;

  @ApiProperty({ description: '外部链接' })
  @IsOptional()
  @IsString({ message: '外部链接必须是字符串' })
  metaLink?: string;

  @ApiProperty({ description: '是否新窗口打开' })
  @IsOptional()
  @IsBoolean({ message: '新窗口打开必须是布尔值' })
  @Type(() => Boolean)
  metaOpenInNewWindow?: boolean;

  @ApiProperty({ description: '重定向地址' })
  @IsOptional()
  @IsString({ message: '重定向地址必须是字符串' })
  redirect?: string;
}

// 创建菜单DTO，继承基础DTO
export class CreateMenuDto extends OmitType(MenuDto, ['id'] as const) {}

// 更新菜单DTO，继承基础DTO但所有字段都是可选的
export class UpdateMenuDto extends PartialType(OmitType(MenuDto, ['id'] as const)) {}

// 菜单列表展示DTO
export class MenuListDto {
  @ApiProperty({ description: '菜单ID' })
  id: number;

  @ApiProperty({ description: '路由名称' })
  name: string;

  @ApiProperty({ description: '权限标识' })
  authCode: string;

  @ApiProperty({ enum: MenuType, description: '菜单类型' })
  type: MenuType;

  @ApiProperty({ description: '菜单路径' })
  path?: string;

  @ApiProperty({ description: '组件' })
  component?: string;

  @ApiProperty({ description: '排序' })
  order: number;

  @ApiProperty({ description: '状态' })
  status: number;

  @ApiProperty({ description: '父级菜单ID' })
  parentId?: number;

  @ApiProperty({ description: '菜单标题' })
  metaTitle?: string;

  @ApiProperty({ description: '菜单图标' })
  metaIcon?: string;

  @ApiProperty({ description: '创建时间' })
  createTime: Date;

  @ApiProperty({ description: '更新时间' })
  updateTime: Date;

  @ApiProperty({ type: [MenuListDto], description: '子菜单列表' })
  children?: MenuListDto[];
}
