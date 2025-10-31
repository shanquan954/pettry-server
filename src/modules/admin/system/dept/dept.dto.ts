import { ApiProperty, OmitType, PartialType } from "@nestjs/swagger";
import { IsString, IsOptional, IsInt, Min, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

export class DeptDto {
    @ApiProperty({ description: '部门ID' })
    @IsOptional()
    @IsInt({ message: '部门ID必须是整数' })
    @Min(1, { message: '部门ID必须大于0' })
    @Type(() => Number)
    id?: number;

    @ApiProperty({ description: '部门名称' })
    @IsNotEmpty({ message: '部门名称不能为空' })
    @IsString({ message: '部门名称必须是字符串' })
    name: string;

    @ApiProperty({ description: '备注' })
    @IsOptional()
    @IsString({ message: '备注必须是字符串' })
    remark?: string;

    @ApiProperty({ description: '排序', default: 0 })
    @IsOptional()
    @IsInt({ message: '排序值必须是整数' })
    @Min(0, { message: '排序值不能小于0' })
    @Type(() => Number)
    order: number = 0;

    @ApiProperty({ description: '部门状态', default: 1 })
    @IsOptional()
    @IsInt({ message: '状态值必须是整数' })
    @Min(0, { message: '状态值不能小于0' })
    @Type(() => Number)
    status: number = 1;

    @ApiProperty({ description: '父级部门ID', minimum: 0 })
    @IsOptional()
    @IsInt({ message: '父级部门ID必须是整数' })
    @Min(0, { message: '父级部门ID不能小于0' })
    @Type(() => Number)
    parentId?: number;
}

// 创建部门DTO，继承基础DTO并排除id字段
export class CreateDeptDto extends OmitType(DeptDto, ['id'] as const) { }

// 更新部门DTO，继承基础DTO但所有字段都是可选的
export class UpdateDeptDto extends PartialType(OmitType(DeptDto, ['id'] as const)) { }

// 部门列表展示DTO
export class DeptListDto {
    @ApiProperty({ description: '部门ID' })
    id: number;

    @ApiProperty({ description: '部门名称' })
    name: string;

    @ApiProperty({ description: '排序' })
    order: number;

    @ApiProperty({ description: '部门状态' })
    status: number;

    @ApiProperty({ description: '备注' })
    remark?: string;

    @ApiProperty({ description: '父级部门ID' })
    parentId?: number;

    @ApiProperty({ description: '创建时间' })
    createTime: Date;

    @ApiProperty({ description: '更新时间' })
    updateTime: Date;

    @ApiProperty({ type: [DeptListDto], description: '子部门列表' })
    children?: DeptListDto[];
}