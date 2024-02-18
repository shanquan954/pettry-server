import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiOkDataResponse } from './common/decorators/swagger.decorator';
import { Public } from './modules/admin/auth/auth.decorator';

@ApiTags('app')
@Controller()
export class AppController {
  @ApiOperation({ summary: 'Hello World' })
  @ApiOkDataResponse(String)
  @Public()
  @Get('/')
  getHello(): string {
    return 'Hello World!';
  }
}
