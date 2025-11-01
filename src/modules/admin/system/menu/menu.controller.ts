import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import {
  ApiCreateDataResponse,
  ApiOkDataResponse,
} from '../../../../common/decorators/swagger.decorator';
import { CreateResDto } from '../../../../common/dto/create.res.dto';
import { DeleteReqDto } from '../../../../common/dto/delete.req.dto';
import { DeleteResDto } from '../../../../common/dto/delete.res.dto';
import { NoPermission } from '../../auth/auth.decorator';
import { MenuPermission } from './menu.decorator';
import { CreateMenuDto, UpdateMenuDto } from './menu.dto';
import { Menu } from './menu.entity';
import { ConvertMenuPipe } from './menu.pipe';
import { MenuService } from './menu.service';

@ApiTags('菜单模块')
@Controller('menu')
export class MenuController {
  constructor(private readonly menuService: MenuService) { }

  @Get('tree')
  @ApiOperation({ summary: '获取树形菜单' })
  @ApiOkDataResponse([Menu])
  @MenuPermission('system:menu:tree', '树形菜单')
  @ApiQuery({ name: 'pid', description: '父级ID', required: false, example: 0 })
  async tree(@Query('pid') pid: number = 0) {
    const tree = await this.menuService.tree(pid);
    return this.menuService.sortTree(tree.map<Menu>(item => this.menuService.routerFormat(item) as Menu));
  }

  @Get('/info/:id')
  @ApiOperation({ summary: '获取菜单信息' })
  @ApiOkDataResponse(Menu)
  @MenuPermission('system:menu:tree', '详情')
  findOne(@Param('id') id: number) {
    return this.menuService.findOne(id);
  }

  @Get('name-exists')
  @ApiOperation({ summary: '菜单名称是否存在' })
  @ApiOkDataResponse(Boolean)
  @NoPermission()
  async nameExists(@Query('name') name: string, @Query('id') id: number) {
    return await this.menuService.nameExists(id, name);
  }

  @Get('path-exists')
  @ApiOperation({ summary: '菜单路径是否存在' })
  @ApiOkDataResponse(Boolean)
  @NoPermission()
  async pathExists(@Query('path') path: string, @Query('id') id: number) {
    return await this.menuService.pathExists(id, path);
  }

  @Post()
  @ApiOperation({ summary: '创建菜单' })
  @ApiCreateDataResponse(CreateResDto)
  @MenuPermission('system:menu:create', '创建')
  create(@Body(new ConvertMenuPipe()) createMenuDto: CreateMenuDto) {
    return this.menuService.create(createMenuDto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新菜单' })
  @ApiOkDataResponse()
  @MenuPermission('system:menu:update', '更新')
  async update(@Param('id') id: number, @Body(new ConvertMenuPipe()) updateMenuDto: UpdateMenuDto) {
    await this.menuService.update(id, updateMenuDto);
  }

  @Delete()
  @ApiOperation({ summary: '删除菜单' })
  @ApiOkDataResponse(DeleteResDto)
  @MenuPermission('system:menu:delete', '删除')
  async delete(@Body() deleteDto: DeleteReqDto) {
    return { affected: await this.menuService.delete(deleteDto) };
  }
}
