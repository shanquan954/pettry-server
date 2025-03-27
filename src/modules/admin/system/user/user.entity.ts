import { ApiProperty } from '@nestjs/swagger';
import {
  BeforeInsert,
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { BaseEntity } from '../../../../entities/base.entity';
import { Role } from '../role/role.entity';

@Entity()
@Unique(['username'])
export class User extends BaseEntity {
  @PrimaryGeneratedColumn()
  @ApiProperty({ description: '用户ID' })
  id: number;
  @Column()
  @ApiProperty({ description: '用户名' })
  username: string;
  @Column()
  password: string;
  @Column()
  @ApiProperty({ description: '昵称' })
  nickname: string;
  @Column()
  @ApiProperty({ description: '头像' })
  avatar: string;

  @ManyToMany(() => Role, (role) => role.users)
  @JoinTable({ name: 'users_roles' })
  roles: Role[];

  @BeforeInsert()
  defaultAvatar() {
    this.avatar = this.avatar
      ? this.avatar
      : `https://ui-avatars.com/api/?name=${this.nickname}`;
  }
}
