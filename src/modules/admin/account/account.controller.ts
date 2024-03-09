import { Body, Controller, Get, Patch } from '@nestjs/common';
import { AccountService } from './account.service';
import { CurrentUser, NoPermission } from '../auth/auth.decorator';
import { JwtPayload } from '../auth/auth.interface';
import { ApiOkDataResponse } from '../../../common/decorators/swagger.decorator';
import { User } from '../../../entities/admin/user.entity';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UpdateUserDto } from '../system/user/user.dto';
import { ChangePasswordDto } from './account.dto';

@ApiTags('账户模块')
@Controller('account')
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @Get()
  @ApiOperation({ summary: '获取管理员资料' })
  @ApiOkDataResponse(User)
  @NoPermission()
  profile(@CurrentUser() payload: JwtPayload) {
    return this.accountService.profile(payload.sub);
  }

  @Patch()
  @ApiOperation({ summary: '更新管理员资料' })
  @ApiOkDataResponse()
  @NoPermission()
  update(
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() payload: JwtPayload,
  ) {
    return this.accountService.update(payload.sub, updateUserDto);
  }

  @Patch('change-password')
  @ApiOperation({ summary: '修改管理员密码' })
  @ApiOkDataResponse()
  @NoPermission()
  changePassword(
    @Body() changePasswordDto: ChangePasswordDto,
    @CurrentUser() payload: JwtPayload,
  ) {
    return this.accountService.changePassword(
      payload.sub,
      changePasswordDto.oldPassword,
      changePasswordDto.newPassword,
    );
  }

  @Get('permission')
  @ApiOperation({ summary: '获取管理员权限' })
  @ApiOkDataResponse([String])
  @NoPermission()
  permission(@CurrentUser() payload: JwtPayload) {
    return this.accountService.permission(payload.sub);
  }
}
