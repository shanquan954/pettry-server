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
        const config = await this.configRepository.find({
            where: { group },
        });
        return config;
    }

    async saveConfigByGroup(group: string, { config }: SaveConfigGroupDto) {
        await this.dataSource.transaction(async manager => {
            await manager.delete(Config, { group });  // 删除旧配置
            if (config.length > 0) {
                const newConfigs = config.map(item => ({ ...item, group }));
                await manager.save(Config, newConfigs);  // 批量保存新配置
            }
        });
    }

    async findOne(group_key: string) {
        const [group, key] = group_key.split('.');
        const config = await this.configRepository.findOneBy({ group, key });
        if (!config) {
            throw new HttpException(`配置值 ${key} 不存在`, 200);
        }
        return config;
    }

    async update(group_key: string, updateConfigDto: UpdateConfigDto) {
        await this.dataSource.transaction(async manager => {
            const [group, key] = group_key.split('.');
            await manager.delete(Config, { group, key });  // 删除旧配置
            await manager.save(Config, updateConfigDto);  // 批量保存新配置
        });
    }


}