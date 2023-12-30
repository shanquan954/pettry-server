import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { BaseEntity } from '../base.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity()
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
}
