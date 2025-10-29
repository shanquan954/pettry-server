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
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ApiCreateDataResponse,
  ApiOkDataResponse,
  ApiOkResponsePaginated,
} from '../../../../common/decorators/swagger.decorator';
import { CreateResDto } from '../../../../common/dto/create.res.dto';
import { DeleteReqDto } from '../../../../common/dto/delete.req.dto';
import { DeleteResDto } from '../../../../common/dto/delete.res.dto';
import { PageOptionsReqDto } from '../../../../common/dto/page-options.req.dto';
import { NoPermission, Public } from '../../auth/auth.decorator';
import { MenuPermission } from '../menu/menu.decorator';
import { CreateUserDto, UpdateUserDto } from './user.dto';
import { User } from './user.entity';
import { UsersService } from './users.service';

@ApiTags('用户模块')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @Get()
  @ApiOperation({ summary: '获取用户列表' })
  @ApiOkResponsePaginated(User)
  @MenuPermission('system:user:list', '列表')
  findAll(@Body() pageOptionsDto: PageOptionsReqDto, @Query() query: Record<string, any>) {
    return this.usersService.findAll(pageOptionsDto, query);
  }

  @Get('info/:id')
  @ApiOperation({ summary: '获取用户信息' })
  @ApiOkDataResponse(User)
  @MenuPermission('system:user:list', '详情')
  findOne(@Param('id') id: number) {
    return this.usersService.findOne(id);
  }

  @Get('username-exists')
  @ApiOperation({ summary: '用户名是否存在' })
  @ApiOkDataResponse(Boolean)
  @NoPermission()
  async usernameExists(@Body('username') username: string, @Body('id') id: number) {
    return await this.usersService.usernameExists(id, username);
  }

  @Post()
  @ApiOperation({ summary: '创建用户' })
  @ApiCreateDataResponse(CreateResDto)
  @MenuPermission('system:user:create', '创建')
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Public()
  @Put(':id')
  @ApiOperation({ summary: '更新用户' })
  @ApiOkDataResponse()
  @MenuPermission('system:user:update', '更新')
  async update(@Param('id') id: number, @Body() updateUserDto: UpdateUserDto) {
    await this.usersService.update(id, updateUserDto);
  }

  @Delete()
  @ApiOperation({ summary: '删除用户' })
  @ApiOkDataResponse(DeleteResDto)
  @MenuPermission('system:user:delete', '删除')
  async delete(@Body() deleteDto: DeleteReqDto) {
    return { affected: await this.usersService.delete(deleteDto) };
  }
}
