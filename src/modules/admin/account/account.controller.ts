import { Body, Controller, Get, Post, Put } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiOkDataResponse } from '../../../common/decorators/swagger.decorator';
import { CurrentUser, NoPermission } from '../auth/auth.decorator';
import { JwtPayload } from '../auth/auth.interface';
import { UpdateUserDto } from '../system/user/user.dto';
import { User } from '../system/user/user.entity';
import { ChangePasswordDto } from './account.dto';
import { AccountService } from './account.service';

@ApiTags('账户模块')
@Controller('account')
export class AccountController {
  constructor(private readonly accountService: AccountService) { }

  @Get()
  @ApiOperation({ summary: '获取管理员资料' })
  @ApiOkDataResponse(User)
  @NoPermission()
  profile(@CurrentUser() payload: JwtPayload) {
    return this.accountService.profile(payload.sub);
  }

  @Put()
  @ApiOperation({ summary: '更新管理员资料' })
  @ApiOkDataResponse()
  @NoPermission()
  update(
    @Body() updateAccountDto: UpdateUserDto,
    @CurrentUser() payload: JwtPayload,
  ) {
    return this.accountService.update(payload.sub, updateAccountDto);
  }

  @Post('verify-password')
  @ApiOperation({ summary: '修改管理员密码' })
  @ApiOkDataResponse(Boolean)
  @NoPermission()
  verifyPassword(
    @Body() changePasswordDto: { password: string },
    @CurrentUser() payload: JwtPayload,
  ) {
    return this.accountService.verifyPassword(
      payload.sub,
      changePasswordDto.password
    );
  }


  @Put('change-password')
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
  authCode(@CurrentUser() payload: JwtPayload) {
    return this.accountService.authCode(payload.sub);
  }


  @Get('all')
  @ApiOperation({ summary: '获取所有菜单' })
  @ApiOkDataResponse([Object])
  @NoPermission()
  async findAll(@CurrentUser() payload: JwtPayload) {
    const authCode = await this.accountService.authCode(payload.sub);
    return this.accountService.findAll(authCode);
  }
}
