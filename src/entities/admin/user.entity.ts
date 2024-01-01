import {
  BeforeInsert,
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { BaseEntity } from '../base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from './role.entity';

@Entity()
@Unique(['username'])
export class User extends BaseEntity {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;
  @Column()
  @ApiProperty()
  username: string;
  @Column()
  password: string;
  @Column()
  @ApiProperty()
  nickname: string;
  @Column()
  @ApiProperty()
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
