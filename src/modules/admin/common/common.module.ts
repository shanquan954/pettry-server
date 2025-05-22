import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigController } from "./config/config.controller";
import { Config } from "./config/config.entity";
import { ConfigService } from "./config/config.service";
import { LocalStorageService } from "./storage/services/local.storage.service";
import { StorageService } from "./storage/services/storage.service";
import { StorageController } from "./storage/storage.controller";
import { Storage } from "./storage/storage.entity";

@Module({
    imports: [TypeOrmModule.forFeature([Storage, Config])],
    controllers: [StorageController, ConfigController],
    providers: [LocalStorageService, StorageService, ConfigService],
    exports: [LocalStorageService, StorageService, ConfigService]
})
export class CommonModule { }