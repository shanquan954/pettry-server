import { BaseEntity } from "#/entities/base.entity";
import { ApiProperty } from "@nestjs/swagger";
import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Storage extends BaseEntity {
    @PrimaryGeneratedColumn()
    @ApiProperty({ description: '文件ID' })
    id: number
    @ApiProperty({ description: '原文件名称' })
    @Column()
    originalName: string
    @ApiProperty({ description: '文件路径' })
    @Column()
    path: string
    @ApiProperty({ description: '文件url' })
    @Column()
    url: string
    @ApiProperty({ description: '文件大小' })
    @Column()
    size: number
    @ApiProperty({ description: '文件类型' })
    @Column()
    mimetype: string
    @ApiProperty({ description: '存储方式' })
    @Column()
    storage: string
    @ApiProperty({ description: '文件hash' })
    @Column()
    hash: string
}