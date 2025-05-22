import { DeleteReqDto } from "#/common/dto/delete.req.dto";
import { ApiProperty } from "@nestjs/swagger";

export class StorageUploadDto {
    @ApiProperty({ type: 'string', format: 'binary' })
    file: any;
    @ApiProperty({ description: 'storage' })
    storage?: string
}

export class StorageDeleteDto extends DeleteReqDto {
    @ApiProperty({ description: 'storage' })
    storage?: string
}
