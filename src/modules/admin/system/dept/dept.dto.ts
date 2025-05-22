import { ApiProperty, OmitType } from "@nestjs/swagger";
import { Dept } from "./dept.entity";

export class DeptDto extends OmitType(Dept, ['id', 'createTime', 'updateTime', 'users']) {
    @ApiProperty({ description: '父级部门ID' })
    parentId?: number;
}

export class CreateDeptDto extends DeptDto { }

export class UpdateDeptDto extends DeptDto { }