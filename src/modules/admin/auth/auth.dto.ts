import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty()
  @IsNotEmpty()
  @MinLength(2)
  username: string;
  @ApiProperty()
  @IsNotEmpty()
  @MinLength(6)
  password: string;
}
