import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsString, IsNotEmpty, IsArray, ValidateNested, IsOptional } from "class-validator";

export class GetConfigGroupDto {
    @ApiProperty({ description: '分组名称' })
    @IsNotEmpty({ message: '分组名称不能为空' })
    @IsString({ message: '分组名称必须是字符串' })
    group: string;
}

export class ConfigItemDto {
    @ApiProperty({ description: '配置组' })
    @IsNotEmpty({ message: '配置组不能为空' })
    @IsString({ message: '配置组必须是字符串' })
    group: string;

    @ApiProperty({ description: '配置键' })
    @IsNotEmpty({ message: '配置键不能为空' })
    @IsString({ message: '配置键必须是字符串' })
    key: string;

    @ApiProperty({ description: '配置值' })
    @IsNotEmpty({ message: '配置值不能为空' })
    @IsString({ message: '配置值必须是字符串' })
    value: string;

    @ApiProperty({ description: '配置说明' })
    @IsOptional()
    @IsString({ message: '配置说明必须是字符串' })
    remark?: string;
}

export class SaveConfigGroupDto {
    @ApiProperty({ description: '配置项', type: [ConfigItemDto] })
    @IsArray({ message: '配置项必须是数组' })
    @ValidateNested({ each: true })
    @Type(() => ConfigItemDto)
    config: ConfigItemDto[];
}

export class CreateConfigDto extends ConfigItemDto {}

export class UpdateConfigDto extends ConfigItemDto {}