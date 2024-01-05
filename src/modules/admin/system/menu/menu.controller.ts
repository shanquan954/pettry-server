import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { MenuService } from './menu.service';
import { CreateMenuDto, UpdateMenuDto } from './menu.dto';
import {
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Menu } from '../../../../entities/admin/menu.entity';
import { Result } from '../../../../common/dto/result.res.dto';
import {
  ApiCreateDataResponse,
  ApiOkResponseData,
} from '../../../../common/decorators/swagger.decorator';
import { MenuPermission } from './menu.decorator';
import { DeleteReqDto } from '../../../../common/dto/delete.req.dto';
import { CreateResDto } from '../../../../common/dto/create.res.dto';

@ApiTags('菜单模块')
@Controller('menu')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  @Get('tree')
  @ApiOperation({ summary: '获取树形菜单' })
  @ApiOkResponseData(Menu)
  @MenuPermission('system:menu:tree', '树形菜单')
  @ApiQuery({ name: 'pid', description: '父级ID', required: false, example: 0 })
  tree(@Query('pid') pid: number = 0) {
    return this.menuService.tree(pid);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取菜单信息' })
  @ApiOkResponseData(Menu)
  @MenuPermission('system:menu:get', '详情')
  findOne(@Param('id') id: number) {
    return this.menuService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建菜单' })
  @ApiCreateDataResponse(CreateResDto)
  @MenuPermission('system:menu:create', '创建')
  create(@Body() createMenuDto: CreateMenuDto) {
    return this.menuService.create(createMenuDto);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新菜单' })
  @ApiOkResponse({ type: Result })
  @MenuPermission('system:menu:update', '更新')
  async update(@Param('id') id: number, @Body() updateMenuDto: UpdateMenuDto) {
    await this.menuService.update(id, updateMenuDto);
  }

  @Delete()
  @ApiOperation({ summary: '删除菜单' })
  @ApiOkResponseData(Number)
  @MenuPermission('system:menu:delete', '删除')
  async delete(@Body() deleteDto: DeleteReqDto) {
    return { affected: await this.menuService.delete(deleteDto) };
  }
}
