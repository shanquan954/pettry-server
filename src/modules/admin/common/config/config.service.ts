import { HttpException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, TreeRepository } from "typeorm";
import { SaveConfigGroupDto, UpdateConfigDto } from "./config.dto";
import { Config } from "./config.entity";

export class ConfigService {
    constructor(
        @InjectRepository(Config)
        private readonly configRepository: TreeRepository<Config>,
        private readonly dataSource: DataSource,
    ) { }

    async getConfigByGroup(group: string) {
        if (!group?.trim()) {
            throw new HttpException('配置组名称不能为空', 400);
        }
        const config = await this.configRepository.find({
            where: { group },
        });
        return config;
    }

    async saveConfigByGroup(group: string, { config }: SaveConfigGroupDto) {
        if (!group?.trim()) {
            throw new HttpException('配置组名称不能为空', 400);
        }
        await this.dataSource.transaction(async manager => {
            await manager.delete(Config, { group });  // 删除旧配置
            if (config.length > 0) {
                const newConfigs = config.map(item => ({ ...item, group }));
                await manager.save(Config, newConfigs);  // 批量保存新配置
            }
        });
    }

    async findOne(group_key: string) {
        if (!group_key?.trim()) {
            throw new HttpException('配置键不能为空', 400);
        }
        if (!group_key.includes('.')) {
            throw new HttpException('配置键格式错误，应为 "group.key"', 400);
        }

        const [group, key] = group_key.split('.');
        if (!group?.trim() || !key?.trim()) {
            throw new HttpException('配置组和键不能为空', 400);
        }

        const config = await this.configRepository.findOneBy({ group, key });
        if (!config) {
            throw new HttpException(`配置值 ${key} 不存在`, 404);
        }
        return config;
    }

    async update(group_key: string, updateConfigDto: UpdateConfigDto) {
        if (!group_key?.trim()) {
            throw new HttpException('配置键不能为空', 400);
        }
        if (!group_key.includes('.')) {
            throw new HttpException('配置键格式错误，应为 "group.key"', 400);
        }

        const [group, key] = group_key.split('.');
        if (!group?.trim() || !key?.trim()) {
            throw new HttpException('配置组和键不能为空', 400);
        }

        await this.dataSource.transaction(async manager => {
            const configRepo = manager.getRepository(Config);
            
            // 检查配置是否存在
            const existingConfig = await configRepo.findOneBy({ group, key });
            if (!existingConfig) {
                throw new HttpException(`配置项 ${group_key} 不存在`, 404);
            }

            // 验证更新数据
            if (updateConfigDto.key !== key || updateConfigDto.group !== group) {
                throw new HttpException('不允许修改配置的键名或组名', 400);
            }

            // 更新配置
            await configRepo.update({ group, key }, updateConfigDto);
        });
    }


}