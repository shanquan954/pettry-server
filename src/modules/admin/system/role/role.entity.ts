import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { BaseEntity } from '../../../../entities/base.entity';
import { Menu } from '../menu/menu.entity';
import { User } from '../user/user.entity';

@Entity()
@Unique(['label'])
export class Role extends BaseEntity {
  @PrimaryGeneratedColumn()
  @ApiProperty({ description: '角色ID' })
  id: number;
  @ApiProperty({ description: '角色名称' })
  @Column()
  name: string;
  @ApiProperty({ description: '角色标签' })
  @Column()
  label: string;

  @ManyToMany(() => User, (users) => users.roles)
  users: User[];
  @ManyToMany(() => Menu, (menu) => menu.roles)
  @JoinTable({ name: 'roles_menus' })
  menus: Menu[];
}
