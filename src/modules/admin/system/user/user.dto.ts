import { IsArray, IsNotEmpty, IsString, Matches } from 'class-validator';
import { ApiProperty, PickType } from '@nestjs/swagger';

export class CreateUserDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ description: '用户名', example: 'shixi' })
  username: string;
  @IsNotEmpty()
  @Matches(/^[0-9A-Za-z!@#$%^&*()_+{}[\]:;<>,.?~\\/-]{6,20}$/, {
    message: '密码格式不正确',
  })
  @ApiProperty({
    description: '密码',
    example: '123456',
    minLength: 6,
    maxLength: 20,
  })
  password: string;
  @IsNotEmpty()
  @ApiProperty({ description: '昵称' })
  nickname: string;
  @ApiProperty({ type: [Number], description: '角色' })
  @IsArray()
  roles: number[];
}

export class UpdateUserDto extends PickType(CreateUserDto, [
  'nickname',
  'roles',
]) {}
