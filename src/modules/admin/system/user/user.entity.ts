import { ApiProperty } from '@nestjs/swagger';
import { Matches } from 'class-validator';
import {
  BeforeInsert,
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
  RelationId,
  Unique,
} from 'typeorm';
import { BaseEntity } from '../../../../entities/base.entity';
import { Dept } from '../dept/dept.entity';
import { Role } from '../role/role.entity';

@Entity()
@Unique(['username'])
export class User extends BaseEntity {
  @PrimaryGeneratedColumn()
  @ApiProperty({ description: '用户ID' })
  id: number;
  @Column()
  @ApiProperty({ description: '用户名', example: 'shixi' })
  username: string;
  @Matches(/^[0-9A-Za-z!@#$%^&*()_+{}[\]:;<>,.?~\\/-]{6,20}$/, {
    message: '密码格式不正确',
  })
  @ApiProperty({
    description: '密码',
    example: '123456',
    minLength: 6,
    maxLength: 20,
  })
  @Column()
  password: string;
  @Column()
  @ApiProperty({ description: '昵称' })
  nickname: string;
  @Column()
  @ApiProperty({ description: '头像' })
  avatar: string;
  @Column({ nullable: true })
  @ApiProperty({ description: '邮箱' })
  email: string;
  @Column({ nullable: true })
  @ApiProperty({ description: '手机号' })
  phone: string;
  @Column({ default: 1 })
  @ApiProperty({ type: 'boolean', description: '状态' })
  status: number;

  @ManyToMany(() => Role, (role) => role.users)
  @JoinTable({ name: 'users_roles' })
  roles: Role[];
  @ManyToMany(() => Dept, (dept) => dept.users)
  @JoinTable({ name: 'users_dept' })
  dept: Dept[];

  @RelationId((user: User) => user.dept)
  deptIds: number[]

  @RelationId((user: User) => user.roles)
  roleIds: number[]

  @BeforeInsert()
  defaultAvatar() {
    this.avatar = this.avatar
      ? this.avatar
      : `https://ui-avatars.com/api/?name=${this.nickname}`;
  }
}
