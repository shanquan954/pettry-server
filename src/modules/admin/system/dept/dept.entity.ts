import { BaseEntity } from "#/entities/base.entity";
import { ApiProperty } from "@nestjs/swagger";
import { Column, Entity, ManyToMany, PrimaryGeneratedColumn, Tree, TreeChildren, TreeParent } from "typeorm";
import { User } from "../user/user.entity";

@Entity()
@Tree('closure-table')
export class Dept extends BaseEntity {
    @PrimaryGeneratedColumn()
    @ApiProperty({ description: '部门ID' })
    id: number;
    @ApiProperty({ description: '部门名称' })
    @Column()
    name: string;
    @ApiProperty({ description: '备注' })
    @Column({ nullable: true, default: null })
    remark?: string;
    @ApiProperty({ description: '排序' })
    @Column({ default: 0 })
    order: number;
    @ApiProperty({ description: '部门状态' })
    @Column({ default: 1 })
    status: number;

    @ManyToMany(() => User, (users) => users.dept)
    users: User[];
    @TreeParent()
    parent: Dept;
    @TreeChildren()
    children: Dept[];
}