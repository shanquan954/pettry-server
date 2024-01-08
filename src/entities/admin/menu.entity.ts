import {
  Column,
  Entity,
  ManyToMany,
  PrimaryGeneratedColumn,
  Tree,
  TreeChildren,
  TreeParent,
  Unique,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { MenuType } from '../../modules/admin/system/menu/menu.enum';
import { BaseEntity } from '../base.entity';
import { Role } from './role.entity';

@Entity()
@Unique(['permission'])
@Tree('closure-table')
export class Menu extends BaseEntity {
  @PrimaryGeneratedColumn()
  @ApiProperty({ description: '菜单ID' })
  id: number;
  @ApiProperty({ description: '父级菜单ID' })
  @Column()
  name: string;
  @ApiProperty({ description: '权限标识' })
  @Column()
  permission: string;
  @ApiProperty({
    type: 'enum',
    enum: MenuType,
    description: '0: 目录 1: 菜单 2: 操作',
  })
  @Column({ type: 'enum', enum: MenuType, comment: '0: 目录 1: 菜单 2: 操作' })
  type: number;
  @ApiProperty({ required: false, description: '图标' })
  @Column({ nullable: true, default: '' })
  icon: string;
  @ApiProperty({ description: '菜单路径' })
  @Column({ nullable: true, default: '' })
  path: string;
  @ApiProperty({ required: false, default: true, description: '是否显示' })
  @Column({ type: 'boolean', default: true, comment: '是否显示' })
  display: boolean;
  @ApiProperty({ required: false, default: 'id', description: '排序' })
  @Column({ default: 0, comment: '排序' })
  order: number;
  @ApiProperty({ required: false, default: false, description: '是否隐藏菜单' })
  @Column({ default: false, comment: '是否隐藏菜单' })
  hideMenu?: boolean;
  @ApiProperty({ required: false, default: false, description: '是否系统生成' })
  @Column({ default: false, comment: '是否系统生成' })
  generated: boolean;

  @ManyToMany(() => Role, (role) => role.menus)
  roles: Role[];
  @TreeParent()
  parent: Menu;
  @TreeChildren()
  children: Menu[];
}
