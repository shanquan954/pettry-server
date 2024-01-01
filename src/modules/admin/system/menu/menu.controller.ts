import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { MenuService } from './menu.service';
import { CreateMenuDto, UpdateMenuDto } from './menu.dto';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Menu } from '../../../../entities/admin/menu.entity';
import {
  ApiOkResponseData,
  ApiOkResponsePaginated,
  Result,
} from '../../../../common/class/result.class';
import { PageOptionsDto } from '../../../../common/dto/page-options.dto';
import { Permission } from '../../auth/auth.decorator';

@ApiTags('菜单模块')
@Controller('menu')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  @Get()
  @ApiOperation({ summary: '获取菜单列表' })
  @ApiOkResponsePaginated(Menu)
  @Permission('system:menu:list', '列表')
  findAll(@Body() pageOptionsDto: PageOptionsDto) {
    return this.menuService.findAll(pageOptionsDto);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取菜单信息' })
  @ApiOkResponseData(Menu)
  @Permission('system:menu:get', '详情')
  findOne(@Param('id') id: number) {
    return this.menuService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建菜单' })
  @ApiOkResponseData(Menu)
  @Permission('system:menu:create', '创建')
  create(@Body() createMenuDto: CreateMenuDto) {
    return this.menuService.create(createMenuDto);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新菜单' })
  @ApiOkResponse({ type: Result })
  @Permission('system:menu:update', '更新')
  async update(@Param('id') id: number, @Body() updateMenuDto: UpdateMenuDto) {
    await this.menuService.update(id, updateMenuDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除菜单' })
  @ApiOkResponse({ type: Result })
  @Permission('system:menu:delete', '删除')
  async delete(@Param('id') id: string) {
    return (await this.menuService.delete(id))
      ? Result.success('删除成功')
      : Result.error('删除失败');
  }
}
