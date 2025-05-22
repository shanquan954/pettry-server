import { calculateFileHash } from "#/utils";
import { HttpException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import dayjs from "dayjs";
import { Request } from "express";
import { mkdir, unlink, writeFile } from "fs/promises";
import { extname, join } from "path";
import { DataSource, Repository } from "typeorm";
import { Storage } from "../storage.entity";

@Injectable()
export class LocalStorageService {

    constructor(
        @InjectRepository(Storage)
        private readonly storageRepository: Repository<Storage>,
        private readonly dataSource: DataSource,
    ) { }

    async upload(file: Express.Multer.File, request: Request) {
        if (!file) {
            throw new HttpException("上传失败", 200);
        }
        const fileName = crypto.randomUUID() + extname(file.originalname);
        const fullFolderPath = `upload/${dayjs().format('YYYYMMDD')}`;
        const path = `${fullFolderPath}/${fileName}`;
        const url = request.protocol + '://' + request.get('host') + '/' + path;
        const hash = calculateFileHash(file.buffer, 'md5');
        const exist = await this.storageRepository.findOne({ where: { hash } })
        if (exist) {
            return {
                path: exist.path,
                url: exist.url
            }
        }
        try {
            await this.storageRepository.save({ path, url, originalName: file.originalname, size: file.size, mimetype: file.mimetype, storage: 'local', hash });
            await mkdir('./' + fullFolderPath, { recursive: true });
            await writeFile(path, file.buffer);
            return {
                path,
                url,
            };
        } catch (err) {
            throw new HttpException("上传失败", 200);
        }
    }

    async delete(storage: Storage) {
        const fullPath = join(process.cwd(), storage.path); // 补全为绝对路径
        try {
            await unlink(fullPath);
        } catch (error) {
            console.error(`Failed to delete file at ${fullPath}:`, error);
        }
    }
}