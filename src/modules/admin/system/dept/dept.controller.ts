import { DeleteReqDto } from "#/common/dto/delete.req.dto";
import { Body, Controller, Delete, Get, Param, Post, Put } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { MenuPermission } from "../menu/menu.decorator";
import { CreateDeptDto, UpdateDeptDto } from "./dept.dto";
import { DeptService } from "./dept.service";

@ApiTags('部门模块')
@Controller('dept')
export class DeptController {

    constructor(private readonly deptService: DeptService) { }

    @Get()
    @ApiOperation({ summary: '获取部门列表' })
    @MenuPermission('system:dept:list', '列表')
    findAll() {
        return this.deptService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: '获取部门详情' })
    @MenuPermission('system:dept:list', '详情')
    findOne(@Param('id') id: number) {
        return this.deptService.findOne(id);
    }

    @Post()
    @ApiOperation({ summary: '创建部门' })
    @MenuPermission('system:dept:create', '创建')
    create(@Body() createDeptDto: CreateDeptDto) {
        return this.deptService.create(createDeptDto);
    }

    @Put(':id')
    @ApiOperation({ summary: '更新部门' })
    @MenuPermission('system:dept:update', '更新')
    update(@Param('id') id: number, @Body() updateDeptDto: UpdateDeptDto) {
        return this.deptService.update(id, updateDeptDto);
    }

    @Delete()
    @ApiOperation({ summary: '删除部门' })
    @MenuPermission('system:dept:delete', '删除')
    delete(@Body() deleteDto: DeleteReqDto) {
        return this.deptService.delete(deleteDto);
    }
}