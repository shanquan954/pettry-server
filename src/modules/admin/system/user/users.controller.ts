import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto } from './user.dto';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { User } from '../../../../entities/admin/user.entity';
import { Result } from '../../../../common/dto/result.res.dto';
import {
  ApiOkResponseData,
  ApiOkResponsePaginated,
} from '../../../../common/decorators/swagger.decorator';
import { PageOptionsReqDto } from '../../../../common/dto/page-options.req.dto';
import { MenuPermission } from '../menu/menu.decorator';

@ApiTags('用户模块')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: '获取用户列表' })
  @ApiOkResponsePaginated(User)
  @MenuPermission('system:user:list', '列表')
  findAll(@Body() pageOptionsDto: PageOptionsReqDto) {
    return this.usersService.findAll(pageOptionsDto);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取用户信息' })
  @ApiOkResponseData(User)
  @MenuPermission('system:user:get', '详情')
  findOne(@Param('id') id: number) {
    return this.usersService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建用户' })
  @ApiOkResponseData(User)
  @MenuPermission('system:user:create', '创建')
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新用户' })
  @ApiOkResponse({ type: Result })
  @MenuPermission('system:user:update', '更新')
  async update(@Param('id') id: number, @Body() updateUserDto: UpdateUserDto) {
    await this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除用户' })
  @ApiOkResponse({ type: Result })
  @MenuPermission('system:user:delete', '删除')
  async delete(@Param('id') id: string) {
    return (await this.usersService.delete(id))
      ? Result.success('删除成功')
      : Result.error('删除失败');
  }
}
