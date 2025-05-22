import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn
} from 'typeorm';
import { BaseEntity } from '../../../../entities/base.entity';
import { Menu } from '../menu/menu.entity';
import { User } from '../user/user.entity';

@Entity()
export class Role extends BaseEntity {
  @PrimaryGeneratedColumn()
  @ApiProperty({ description: '角色ID' })
  id: number;
  @ApiProperty({ description: '角色名称' })
  @Column()
  name: string;
  @ApiProperty({ description: '角色描述' })
  @Column({ type: 'text', nullable: true, default: '' })
  remark?: string;
  @ApiProperty({ description: '角色状态' })
  @Column({ default: 1 })
  status: number;

  @ManyToMany(() => User, (users) => users.roles)
  users: User[];
  @ManyToMany(() => Menu, (menu) => menu.roles)
  @JoinTable({ name: 'roles_menus' })
  menus: Menu[];
}
