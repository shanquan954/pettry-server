import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiOkDataResponse } from './common/decorators/swagger.decorator';
import { Public } from './modules/admin/auth/auth.decorator';
import { MenuPermission } from './modules/admin/system/menu/menu.decorator';

@ApiTags('首页')
@Controller()
export class AppController {
  @ApiOperation({ summary: 'Hello World' })
  @ApiOkDataResponse(String)
  @Get('/')
  @MenuPermission('app:hello', 'Hello World')
  getHello(): string {
    return 'Hello World!';
  }

  @ApiOperation({ summary: '健康检查' })
  @ApiOkDataResponse(String)
  @Get('/health')
  @Public()
  healthCheck(): string {
    return 'OK';
  }
}
