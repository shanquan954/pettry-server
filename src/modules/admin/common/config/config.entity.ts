import { BaseEntity } from "#/entities/base.entity";
import { ApiProperty } from "@nestjs/swagger";
import { Column, Entity, PrimaryColumn, Unique } from "typeorm";

@Entity()
@Unique(['group', 'key'])
export class Config extends BaseEntity {

    @ApiProperty({ description: '配置名称' })
    @PrimaryColumn()
    key: string;

    @ApiProperty({ description: '类型' })
    @PrimaryColumn()
    type: string;

    @ApiProperty({ description: '配置值' })
    @Column({ nullable: true, default: null })
    value?: string;

    @ApiProperty({ description: '分组' })
    @Column({ nullable: true, default: null })
    group?: string;
}
