import { Body, Controller, Post } from '@nestjs/common';
import { LoginDto, LoginResDto } from './auth.dto';
import { AuthService } from './auth.service';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from './auth.decorator';
import { ApiCreateDataResponse } from '../../../common/decorators/swagger.decorator';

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
}
