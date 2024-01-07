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
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { User } from '../../../../entities/admin/user.entity';
import {
  ApiCreateDataResponse,
  ApiOkDataResponse,
  ApiOkResponsePaginated,
} from '../../../../common/decorators/swagger.decorator';
import { PageOptionsReqDto } from '../../../../common/dto/page-options.req.dto';
import { MenuPermission } from '../menu/menu.decorator';
import { DeleteReqDto } from '../../../../common/dto/delete.req.dto';
import { DeleteResDto } from '../../../../common/dto/delete.res.dto';
import { CreateResDto } from '../../../../common/dto/create.res.dto';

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
  @ApiOkDataResponse(User)
  @MenuPermission('system:user:get', '详情')
  findOne(@Param('id') id: number) {
    return this.usersService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建用户' })
  @ApiCreateDataResponse(CreateResDto)
  @MenuPermission('system:user:create', '创建')
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Patch(':id')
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
