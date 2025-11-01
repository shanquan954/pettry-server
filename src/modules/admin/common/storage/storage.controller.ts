import { ApiOkDataResponse, ApiOkResponsePaginated } from "#/common/decorators/swagger.decorator";
import { DeleteResDto } from "#/common/dto/delete.res.dto";
import { PageOptionsReqDto } from "#/common/dto/page-options.req.dto";
import { Body, Controller, Delete, Get, Post, Req, UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Request } from "express";
import { NoPermission } from "../../auth/auth.decorator";
import { MenuPermission } from "../../system/menu/menu.decorator";
import { ConfigService } from "../config/config.service";
import { LocalStorageService } from "./services/local.storage.service";
import { StorageService } from "./services/storage.service";
import { StorageDeleteDto, StorageUploadDto } from "./storage.dto";
import { Storage } from "./storage.entity";
import { storageEngines } from "./storage.interface";

@ApiTags('存储管理')
@Controller('storage')
export class StorageController {

    constructor(
        private readonly localStorageService: LocalStorageService,
        private readonly storageService: StorageService,
        private readonly configService: ConfigService
    ) { }

    @Get('engines')
    @ApiOperation({ summary: '获取支持的存储引擎' })
    @NoPermission()
    getEngines() {
        return storageEngines;
    }

    @Post('upload')
    @ApiOperation({ summary: '上传文件' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        type: StorageUploadDto,
    })
    @UseInterceptors(FileInterceptor('file'))
    @NoPermission()
    async uploadFile(@UploadedFile() file: Express.Multer.File, @Req() request: Request, @Body() storageUploadDto: StorageUploadDto) {
        const { value } = await this.configService.findOne('basic.storageEngine');
        const uploadEngine = storageUploadDto.storage || value || 'local';
        if (uploadEngine === 'local') {
            return this.localStorageService.upload(file, request);
        } else {
            throw new Error('不支持的存储引擎: ' + uploadEngine);
        }
    }

    @Get()
    @ApiOperation({ summary: '储存列表' })
    @ApiOkResponsePaginated(Storage)
    @MenuPermission('storage:list')
    async getList(@Body() pageOptionsDto: PageOptionsReqDto) {
        return this.storageService.findAll(pageOptionsDto);
    }


    @Delete()
    @ApiOperation({ summary: '删除' })
    @ApiOkDataResponse(DeleteResDto)
    @MenuPermission('storage:delete', '删除')
    async delete(@Body() storageDeleteDto: StorageDeleteDto) {
        const { value } = await this.configService.findOne('basic.storageEngine');
        storageDeleteDto.storage = storageDeleteDto.storage || value || 'local';
        return this.storageService.delete(storageDeleteDto);
    }

}