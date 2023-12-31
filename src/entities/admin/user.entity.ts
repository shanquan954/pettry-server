import {
  BeforeInsert,
  Column,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { BaseEntity } from '../base.entity';
import { ApiProperty } from '@nestjs/swagger';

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

  @BeforeInsert()
  defaultAvatar() {
    this.avatar = this.avatar
      ? this.avatar
      : `https://ui-avatars.com/api/?name=${this.nickname}`;
  }
}
