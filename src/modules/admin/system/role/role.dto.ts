import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, IsNotEmpty, Min, IsArray, ArrayMinSize } from 'class-validator';
import { Type } from 'class-transformer';

export class RoleDto {
  @ApiProperty({ description: '角色ID' })
  @IsOptional()
  @IsInt({ message: '角色ID必须是整数' })
  @Min(1, { message: '角色ID必须大于0' })
  id?: number;

  @ApiProperty({ description: '角色名称' })
  @IsNotEmpty({ message: '角色名称不能为空' })
  @IsString({ message: '角色名称必须是字符串' })
  name: string;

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

  @ApiProperty({ description: '备注' })
  @IsOptional()
  @IsString({ message: '备注必须是字符串' })
  remark?: string;

  @ApiProperty({ type: [Number], description: '菜单权限' })
  @IsArray({ message: '菜单权限必须是数组' })
  @IsInt({ each: true, message: '菜单ID必须是整数' })
  @ArrayMinSize(1, { message: '至少需要分配一个菜单权限' })
  @Type(() => Number)
  menus: number[];
}

// 创建角色DTO，继承基础DTO
export class CreateRoleDto extends OmitType(RoleDto, ['id'] as const) {}

// 更新角色DTO，继承基础DTO但所有字段都是可选的
export class UpdateRoleDto extends PartialType(OmitType(RoleDto, ['id'] as const)) {}

// 角色列表展示DTO，不需要那么严格的验证
export class RoleListDto {
  @ApiProperty({ description: '角色ID' })
  id: number;

  @ApiProperty({ description: '角色名称' })
  name: string;

  @ApiProperty({ description: '排序' })
  order: number;

  @ApiProperty({ description: '状态' })
  status: number;

  @ApiProperty({ description: '备注' })
  remark?: string;

  @ApiProperty({ description: '创建时间' })
  createTime: Date;

  @ApiProperty({ description: '更新时间' })
  updateTime: Date;

  @ApiProperty({ type: [Number], description: '菜单权限ID列表' })
  menus: number[];
}
