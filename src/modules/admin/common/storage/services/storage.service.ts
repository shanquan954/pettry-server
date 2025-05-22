import { PageOptionsReqDto } from "#/common/dto/page-options.req.dto";
import { PaginatedResult } from "#/common/dto/result.res.dto";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, In, Repository } from "typeorm";
import { StorageDeleteDto } from "../storage.dto";
import { Storage } from "../storage.entity";
import { LocalStorageService } from "./local.storage.service";

@Injectable()
export class StorageService {
    constructor(
        @InjectRepository(Storage)
        private readonly storageRepository: Repository<Storage>,
        private readonly dataSource: DataSource,
        private readonly localStorageService: LocalStorageService,


    ) { }

    async findAll(
        pageOptionsDto: PageOptionsReqDto,
    ): Promise<PaginatedResult<Storage>> {
        const items = await this.storageRepository.find({
            skip: (pageOptionsDto.page - 1) * pageOptionsDto.pageSize,
            take: pageOptionsDto.pageSize,
        });
        return {
            items,
            total: await this.storageRepository.count(),
        };
    }

    async delete(storageDeleteDto: StorageDeleteDto) {
        const storages = await this.storageRepository.findBy({ id: In(storageDeleteDto.ids) });
        let affected_total = 0;
        await this.dataSource.transaction(async (manager) => {
            for (const storage of storages) {
                if (storage.storage === 'local') {
                    this.localStorageService.delete(storage)
                } else {
                    throw new Error('不支持的存储引擎');
                }
                const result = await manager.getRepository(Storage).delete(storage.id);
                affected_total += result.affected;
            }
        });
        return affected_total;
    }
}