import { Body, Controller, Get, Param, Put } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { MenuPermission } from "../../system/menu/menu.decorator";
import { SaveConfigGroupDto, UpdateConfigDto } from "./config.dto";
import { ConfigService } from "./config.service";

@ApiTags('配置模块')
@Controller('config')
export class ConfigController {

    constructor(private readonly configService: ConfigService) { }

    @Get('group/:group')
    @ApiOperation({ summary: '获取配置分组' })
    @MenuPermission('system:config', '列表')
    getConfigByGroup(@Param('group') group: string) {
        return this.configService.getConfigByGroup(group);
    }

    @Put('group/:group')
    @ApiOperation({ summary: '保存配置分组' })
    @MenuPermission('system:config', '创建')
    saveConfigByGroup(@Param('group') group: string, @Body() saveConfigGroupDto: SaveConfigGroupDto) {
        return this.configService.saveConfigByGroup(group, saveConfigGroupDto);
    }

    @Get('get/:group_key')
    @ApiOperation({ summary: '获取配置详情' })
    @MenuPermission('system:config', '详情')
    findOne(@Param('group_key') group_key: string) {
        return this.configService.findOne(group_key);
    }

    @Put('set/:group_key')
    @ApiOperation({ summary: '更新配置' })
    @MenuPermission('system:config', '更新')
    update(@Param('group_key') group_key: string, @Body() updateConfigDto: UpdateConfigDto) {
        return this.configService.update(group_key, updateConfigDto);
    }

}