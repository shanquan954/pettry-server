import { IsNotEmpty, IsString, IsStrongPassword } from 'class-validator';
import { ApiProperty, PickType } from '@nestjs/swagger';

export class CreateUserDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ description: '用户名', example: 'shixi' })
  username: string;
  @IsNotEmpty()
  @IsStrongPassword()
  @ApiProperty()
  password: string;
  @IsNotEmpty()
  @ApiProperty()
  nickname: string;
}

export class UpdateUserDto extends PickType(CreateUserDto, ['nickname']) {}
