import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as fs from 'fs';
import * as path from 'path';
import request from 'supertest';
import { AppModule } from '../../../../src/app.module';
import { loginAsAdmin, setApp } from '../../../shared/utils/test-helper';

describe('存储模块', () => {
    let app: INestApplication;
    let token: string;
    let filePath: string;
    let fileId: number;

    beforeAll(async () => {
        const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
        app = module.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();
        setApp(app);
        token = (await loginAsAdmin()).accessToken;

        const fixturePath = path.resolve(__dirname, '../../../fixtures/files', 'test-upload.txt');
        fs.writeFileSync(fixturePath, 'E2E file upload test');
    }, 30000);

    afterAll(async () => {
        await app.close();
    });

    it('/storage/engines (GET) - 获取引擎', () => {
        return request(app.getHttpServer())
            .get('/storage/engines')
            .set('Authorization', `Bearer ${token}`)
            .expect(200);
    });

    it('/storage/upload (POST) - 上传文件', async () => {
        const res = await request(app.getHttpServer())
            .post('/storage/upload')
            .set('Authorization', `Bearer ${token}`)
            .attach('file', path.resolve(__dirname, '../../../fixtures/files', 'test-upload.txt'))
            .field('storage', 'local')
            .expect(201);
        filePath = res.body.data.path;
    });

    it('/storage (GET) - 列表中应有文件', () => {
        return request(app.getHttpServer())
            .get('/storage')
            .set('Authorization', `Bearer ${token}`)
            .send({ page: 1, pageSize: 10 })
            .expect(200)
            .expect(res => {
                const file = res.body.data.items.find((f: any) => f.path === filePath);
                // 检查本地是否存在该文件
                expect(fs.existsSync(filePath)).toBe(true);
                fileId = file.id;
                expect(file).toBeDefined();
            });
    });

    it('/storage (DELETE) - 删除文件', () => {
        return request(app.getHttpServer())
            .delete('/storage')
            .set('Authorization', `Bearer ${token}`)
            .send({ ids: [fileId], storage: 'local' })
            .expect(res => {
                expect(res.status).toBe(200);
                // 检查本地文件已被删除
                expect(fs.existsSync(filePath)).toBe(false);
            });
    });
});
