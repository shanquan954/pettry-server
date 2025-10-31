import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEmail, IsOptional, MinLength, IsArray, IsInt, ArrayMinSize, Matches, IsNotEmpty } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ description: '用户名', example: 'shixi' })
  @IsNotEmpty({ message: '用户名不能为空' })
  @IsString({ message: '用户名必须是字符串' })
  @MinLength(2, { message: '用户名长度不能小于2个字符' })
  @Matches(/^[a-zA-Z0-9_-]+$/, { message: '用户名只能包含字母、数字、下划线和连字符' })
  username: string;

  @ApiProperty({
    description: '密码',
    example: '123456',
    minLength: 6,
    maxLength: 20
  })
  @IsNotEmpty({ message: '密码不能为空' })
  @MinLength(6, { message: '密码长度不能小于6个字符' })
  @Matches(/^[0-9A-Za-z!@#$%^&*()_+{}[\]:;<>,.?~\\/-]{6,20}$/, {
    message: '密码必须包含字母、数字或特殊字符',
  })
  password: string;

  @ApiProperty({ description: '昵称' })
  @IsNotEmpty({ message: '昵称不能为空' })
  @IsString({ message: '昵称必须是字符串' })
  @MinLength(2, { message: '昵称长度不能小于2个字符' })
  nickname: string;

  @ApiProperty({ description: '邮箱' })
  @IsOptional()
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  email?: string;

  @ApiProperty({ description: '手机号' })
  @IsOptional()
  @Matches(/^1[3-9]\d{9}$/, { message: '请输入有效的手机号' })
  phone?: string;

  @ApiProperty({ description: '状态', example: 1, default: 1 })
  @IsOptional()
  @IsInt({ message: '状态必须是整数' })
  status: number = 1;

  @ApiProperty({ description: '角色ID列表' })
  @IsArray({ message: '角色必须是数组' })
  @ArrayMinSize(1, { message: '至少指定一个角色' })
  @IsInt({ each: true, message: '角色ID必须是整数' })
  roles: number[];

  @ApiProperty({ description: '部门ID列表' })
  @IsArray({ message: '部门必须是数组' })
  @IsInt({ each: true, message: '部门ID必须是整数' })
  dept: number[];

  @ApiProperty({ description: '头像' })
  @IsOptional()
  @IsString({ message: '头像必须是字符串' })
  avatar?: string;
}

export class UpdateUserDto implements Partial<CreateUserDto> {
  @ApiProperty({ description: '用户名', example: 'shixi' })
  @IsOptional()
  @IsString({ message: '用户名必须是字符串' })
  @MinLength(2, { message: '用户名长度不能小于2个字符' })
  @Matches(/^[a-zA-Z0-9_-]+$/, { message: '用户名只能包含字母、数字、下划线和连字符' })
  username?: string;

  @ApiProperty({
    description: '密码',
    example: '123456',
    minLength: 6,
    maxLength: 20
  })
  @IsOptional()
  @MinLength(6, { message: '密码长度不能小于6个字符' })
  @Matches(/^[0-9A-Za-z!@#$%^&*()_+{}[\]:;<>,.?~\\/-]{6,20}$/, {
    message: '密码必须包含字母、数字或特殊字符',
  })
  password?: string;

  @ApiProperty({ description: '昵称' })
  @IsOptional()
  @IsString({ message: '昵称必须是字符串' })
  @MinLength(2, { message: '昵称长度不能小于2个字符' })
  nickname?: string;

  @ApiProperty({ description: '邮箱' })
  @IsOptional()
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  email?: string;

  @ApiProperty({ description: '手机号' })
  @IsOptional()
  @Matches(/^1[3-9]\d{9}$/, { message: '请输入有效的手机号' })
  phone?: string;

  @ApiProperty({ description: '状态', example: 1 })
  @IsOptional()
  @IsInt({ message: '状态必须是整数' })
  status?: number;

  @ApiProperty({ description: '角色ID列表' })
  @IsOptional()
  @IsArray({ message: '角色必须是数组' })
  @ArrayMinSize(1, { message: '至少指定一个角色' })
  @IsInt({ each: true, message: '角色ID必须是整数' })
  roles?: number[];

  @ApiProperty({ description: '部门ID列表' })
  @IsOptional()
  @IsArray({ message: '部门必须是数组' })
  @IsInt({ each: true, message: '部门ID必须是整数' })
  dept?: number[];

  @ApiProperty({ description: '头像' })
  @IsOptional()
  @IsString({ message: '头像必须是字符串' })
  avatar?: string;
}
