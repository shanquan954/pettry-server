import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, Length } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({ description: '旧密码' })
  @IsNotEmpty({ message: '旧密码不能为空' })
  oldPassword: string;
  @IsNotEmpty({ message: '新密码不能为空' })
  @Length(6, 20, { message: '密码长度为6-20位' })
  @ApiProperty({ description: '新密码' })
  newPassword: string;
}
