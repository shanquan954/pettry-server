import {
  BaseEntity,
  Column,
  Entity,
  JoinColumn,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from './role.entity';
import { MenuType } from '../../modules/admin/system/menu/menu.enum';

@Entity()
@Unique(['permission'])
export class Menu extends BaseEntity {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;
  @ApiProperty()
  @Column({ default: 0 })
  parentId: number;
  @ApiProperty()
  @Column()
  name: string;
  @ApiProperty()
  @Column()
  permission: string;
  @ApiProperty({
    type: 'enum',
    enum: MenuType,
    description: '0: 目录 1: 菜单 2: 操作',
  })
  @Column({ type: 'enum', enum: MenuType, comment: '0: 目录 1: 菜单 2: 操作' })
  type: number;
  @ApiProperty()
  @Column({ nullable: true })
  icon: string;
  @ApiProperty()
  @Column({ nullable: true })
  path: string;
  @ApiProperty()
  @Column({ type: 'boolean', default: true, comment: '是否显示' })
  display: boolean;
  @ApiProperty()
  @Column({ default: 0, comment: '排序' })
  order: number;
  @ApiProperty()
  @Column({ default: false, comment: '是否隐藏菜单' })
  hideMenu?: boolean;
  @ApiProperty()
  @Column({ default: false, comment: '是否系统生成' })
  generated: boolean;

  @ManyToMany(() => Role, (role) => role.menus)
  roles: Role[];
  @ManyToOne(() => Menu, (menu) => menu.children, {
    nullable: true,
    createForeignKeyConstraints: false,
  })
  @JoinColumn({ name: 'parentId' })
  parent: Menu;
  @OneToMany(() => Menu, (menu) => menu.parent)
  children: Menu[];
}
