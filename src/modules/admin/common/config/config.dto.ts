import { ApiProperty, OmitType } from "@nestjs/swagger";
import { Config } from "./config.entity";

export class GetConfigGroupDto {
    @ApiProperty({ description: '分组名称' })
    group: string;
}

export class SaveConfigGroupDto {
    @ApiProperty({ description: '配置项' })
    config: Config[];
}





export class ConfigDto extends OmitType(Config, ['createTime', 'updateTime']) {
}

export class CreateConfigDto extends ConfigDto { }

export class UpdateConfigDto extends ConfigDto { }