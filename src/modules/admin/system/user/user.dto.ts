import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import { User } from './user.entity';

export class CreateUserDto extends OmitType(User, ['id', 'updateTime', 'createTime', 'defaultAvatar', 'roles', 'dept']) {
  @ApiProperty({ description: '角色ID' })
  roles: number[];
  @ApiProperty({ description: '部门ID' })
  dept: number[];
}

export class UpdateUserDto extends PartialType(OmitType(User, ['id', 'updateTime', 'createTime', 'defaultAvatar', 'roles', 'dept'])) {
  @ApiProperty({ description: '角色ID' })
  roles?: number[];
  @ApiProperty({ description: '部门ID' })
  dept?: number[];
}
