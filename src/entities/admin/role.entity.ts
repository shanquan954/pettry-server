import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntity } from '../base.entity';
import { User } from './user.entity';
import { Menu } from './menu.entity';

@Entity()
@Unique(['label'])
export class Role extends BaseEntity {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;
  @ApiProperty()
  @Column()
  name: string;
  @ApiProperty()
  @Column()
  label: string;

  @ManyToMany(() => User, (users) => users.roles)
  users: User[];
  @ManyToMany(() => Menu, (menu) => menu.roles)
  @JoinTable({ name: 'roles_menus' })
  menus: Menu[];
}
