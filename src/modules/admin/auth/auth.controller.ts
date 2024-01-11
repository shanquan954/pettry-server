import { Body, Controller, Delete, Post } from '@nestjs/common';
import { LoginDto, LoginResDto } from './auth.dto';
import { AuthService } from './auth.service';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser, NoPermission, Public } from './auth.decorator';
import {
  ApiCreateDataResponse,
  ApiOkDataResponse,
} from '../../../common/decorators/swagger.decorator';
import { JwtPayload } from './auth.interface';

@ApiTags('认证模块')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: '登录' })
  @Post('login')
  @ApiCreateDataResponse(LoginResDto)
  @Public()
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @ApiOperation({ summary: '退出登录' })
  @Delete('logout')
  @NoPermission()
  @ApiOkDataResponse()
  logout(@CurrentUser() user: JwtPayload) {
    return this.authService.logout(user);
  }
}
