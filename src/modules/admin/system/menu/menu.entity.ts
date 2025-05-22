import { ApiProperty } from '@nestjs/swagger';
import { BaseEntity } from 'src/entities/base.entity';
import {
  Column,
  Entity,
  ManyToMany,
  PrimaryGeneratedColumn,
  Tree,
  TreeChildren,
  TreeParent
} from 'typeorm';
import { Role } from '../role/role.entity';
import { MenuType } from './menu.enum';

@Entity()
@Tree('closure-table')
export class Menu extends BaseEntity {
  @PrimaryGeneratedColumn()
  @ApiProperty({ description: '菜单ID' })
  id: number;
  @ApiProperty({ description: '路由名称' })
  @Column()
  name: string;
  @ApiProperty({ description: '权限标识' })
  @Column()
  authCode: string;
  @ApiProperty({ type: 'enum', enum: MenuType })
  @Column({ type: 'enum', enum: MenuType, comment: '菜单类型' })
  type: string;
  @ApiProperty({ description: '菜单路径' })
  @Column({ nullable: true, default: '' })
  path: string;
  @ApiProperty({ description: '组件', required: true })
  @Column({ nullable: true, comment: '组件' })
  component: string;
  @ApiProperty({ required: false, default: 'id', description: '排序' })
  @Column({ default: 0, comment: '排序' })
  order: number;
  @ApiProperty({ required: false, description: '状态' })
  @Column({ default: 1, comment: '状态' })
  status: number;
  @ApiProperty({ required: false, description: '标题' })
  @Column({ nullable: true, default: null })
  metaTitle?: string;
  @ApiProperty({ required: false, description: '图标' })
  @Column({ nullable: true, default: null })
  metaIcon?: string;
  @ApiProperty({ required: false, description: '激活图标' })
  @Column({ nullable: true, default: null })
  metaActiveIcon?: string;
  @ApiProperty({ required: false, description: '是否固定tab' })
  @Column({ nullable: true, type: 'boolean', default: null, comment: '是否固定tab' })
  metaAffixTab?: boolean;
  @ApiProperty({ required: false, description: '固定tab排序' })
  @Column({ nullable: true, default: null })
  metaAffixTabOrder?: number;
  @ApiProperty({ required: false, description: '特定角色访问' })
  @Column({ type: 'simple-array', nullable: true, default: null })
  metaAuthority?: string[];
  @ApiProperty({ required: false, description: '徽标' })
  @Column({ default: null, comment: '徽标' })
  metaBadge?: string;
  @ApiProperty({ required: false, description: '徽标类型' })
  @Column({ comment: '徽标类型', nullable: true, default: null })
  metaBadgeType?: string;
  @ApiProperty({ required: false, description: '徽标颜色' })
  @Column({ comment: '徽标类型', nullable: true, default: null })
  metaBadgeVariants?: string;
  @ApiProperty({ required: false, description: '是否隐藏子菜单' })
  @Column({ type: 'boolean', default: null, comment: '是否隐藏子菜单' })
  metaHideChildrenInMenu?: boolean;
  @ApiProperty({ required: false, description: '是否隐藏在面包屑中' })
  @Column({ type: 'boolean', default: null, comment: '是否隐藏在面包屑中' })
  metaHideInBreadcrumb?: boolean;
  @ApiProperty({ required: false, description: '是否隐藏在菜单中' })
  @Column({ type: 'boolean', default: null, comment: '是否隐藏在菜单中' })
  metaHideInMenu?: boolean;
  @ApiProperty({ required: false, description: '是否隐藏在标签页中' })
  @Column({ type: 'boolean', default: null, comment: '是否隐藏在标签页中' })
  metaHideInTab?: boolean;
  @ApiProperty({ required: false, description: 'iframe地址' })
  @Column({ nullable: true, default: null })
  metaIframeSrc?: string;
  @ApiProperty({ required: false, description: '是否忽略权限' })
  @Column({ type: 'boolean', default: null, comment: '是否忽略权限' })
  metaIgnoreAccess?: boolean;
  @ApiProperty({ required: false, description: '是否开启keep alive缓存' })
  @Column({ type: 'boolean', default: null, comment: '是否开启keep alive缓存' })
  metaKeepAlive?: boolean;
  @ApiProperty({ required: false, description: '外链' })
  @Column({ nullable: true, default: null })
  metaLink?: string;
  @ApiProperty({ required: false, description: '是否新窗口打开' })
  @Column({ type: 'boolean', default: null, comment: '是否新窗口打开' })
  metaOpenInNewWindow?: boolean;
  @ApiProperty({ required: false, description: '重定向' })
  @Column({ nullable: true, default: null })
  redirect?: string;


  @ManyToMany(() => Role, (role) => role.menus)
  roles: Role[];
  @TreeParent()
  parent: Menu;
  @TreeChildren()
  children: Menu[];
}