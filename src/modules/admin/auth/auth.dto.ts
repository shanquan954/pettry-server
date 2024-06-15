import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty()
  @IsNotEmpty()
  @MinLength(2, { message: '用户名长度不能小于2位' })
  username: string;
  @ApiProperty()
  @IsNotEmpty()
  @MinLength(6, { message: '密码长度不能小于6位' })
  password: string;
}

export class RefreshDto {
  @ApiProperty()
  @IsNotEmpty()
  refresh_token: string;
}

export class LoginResDto {
  @ApiProperty({ description: 'jwt' })
  accessToken: string;
}
