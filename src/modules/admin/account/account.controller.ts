import { Body, Controller, Get, Patch } from '@nestjs/common';
import { AccountService } from './account.service';
import { CurrentUser } from '../auth/auth.decorator';
import { JwtPayload } from '../auth/auth.interface';
import { ApiOkDataResponse } from '../../../common/decorators/swagger.decorator';
import { User } from '../../../entities/admin/user.entity';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { MenuPermission } from '../system/menu/menu.decorator';
import { UpdateUserDto } from '../system/user/user.dto';

@ApiTags('账户模块')
@Controller('account')
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @Get()
  @ApiOperation({ summary: '获取管理员资料' })
  @ApiOkDataResponse(User)
  @MenuPermission('system:account:profile', '获取管理员资料')
  profile(@CurrentUser() payload: JwtPayload) {
    return this.accountService.profile(payload.sub);
  }

  @Patch()
  @ApiOperation({ summary: '更新管理员资料' })
  @ApiOkDataResponse()
  @MenuPermission('system:account:update', '更新管理员资料')
  update(
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() payload: JwtPayload,
  ) {
    return this.accountService.update(payload.sub, updateUserDto);
  }

  @Get('permission')
  @ApiOperation({ summary: '获取管理员权限' })
  @ApiOkDataResponse([String])
  @MenuPermission('system:account:permission', '获取管理员权限')
  permission(@CurrentUser() payload: JwtPayload) {
    return this.accountService.permission(payload.sub);
  }
}
