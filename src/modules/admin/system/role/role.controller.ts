import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { RoleService } from './role.service';
import { CreateRoleDto, UpdateRoleDto } from './role.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '../../../../entities/admin/role.entity';
import {
  ApiCreateDataResponse,
  ApiOkDataResponse,
  ApiOkResponsePaginated,
} from '../../../../common/decorators/swagger.decorator';
import { PageOptionsReqDto } from '../../../../common/dto/page-options.req.dto';
import { MenuPermission } from '../menu/menu.decorator';
import { DeleteReqDto } from '../../../../common/dto/delete.req.dto';
import { CreateResDto } from '../../../../common/dto/create.res.dto';
import { DeleteResDto } from '../../../../common/dto/delete.res.dto';

@ApiTags('角色模块')
@Controller('role')
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Get()
  @ApiOperation({ summary: '获取角色列表' })
  @ApiOkResponsePaginated(Role)
  @MenuPermission('system:role:list', '列表')
  findAll(@Body() pageOptionsDto: PageOptionsReqDto) {
    return this.roleService.findAll(pageOptionsDto);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取角色信息' })
  @ApiOkDataResponse(Role)
  @MenuPermission('system:role:get', '详情')
  findOne(@Param('id') id: number) {
    return this.roleService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建角色' })
  @ApiCreateDataResponse(CreateResDto)
  @MenuPermission('system:role:create', '创建')
  create(@Body() createRoleDto: CreateRoleDto) {
    return this.roleService.create(createRoleDto);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新角色' })
  @ApiOkDataResponse()
  @MenuPermission('system:role:update', '更新')
  async update(@Param('id') id: number, @Body() updateRoleDto: UpdateRoleDto) {
    await this.roleService.update(id, updateRoleDto);
  }

  @Delete()
  @ApiOperation({ summary: '删除角色' })
  @ApiOkDataResponse(DeleteResDto)
  @MenuPermission('system:role:delete', '删除')
  async delete(@Body() deleteDto: DeleteReqDto) {
    return { affected: await this.roleService.delete(deleteDto) };
  }
}
