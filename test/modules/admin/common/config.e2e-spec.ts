import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../../../src/app.module';
import { loginAsAdmin, setApp } from '../../../shared/utils/test-helper';

describe('配置模块(basic 组)', () => {
    let app: INestApplication;
    let token: string;

    beforeAll(async () => {
        const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
        app = module.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();
        setApp(app);
        token = (await loginAsAdmin()).accessToken;
    });

    afterAll(async () => {
        await app.close();
    });

    it('/config/group/basic (GET) - 获取 basic 配置', () => {
        return request(app.getHttpServer())
            .get('/config/group/basic')
            .set('Authorization', `Bearer ${token}`)
            .expect(200)
            .expect(res => {
                // data 是一个数组，需要查找特定的配置项
                const configs = res.body.data;
                const storageEngine = configs.find(item => item.key === 'storageEngine');
                const title = configs.find(item => item.key === 'title');

                expect(storageEngine.value).toBe('local');
                expect(title.value).toBe('Shixi');
            });
    });

    it('/config/set/basic.title (PUT) - 更新 title', () => {
        return request(app.getHttpServer())
            .put('/config/set/basic.title')
            .set('Authorization', `Bearer ${token}`)
            .send({ group: 'basic', key: 'title', value: 'E2E标题', type: 'string' })
            .expect(200);
    });

    it('/config/get/basic.title (GET) - 验证更新', () => {
        return request(app.getHttpServer())
            .get('/config/get/basic.title')
            .set('Authorization', `Bearer ${token}`)
            .expect(200)
            .expect(res => expect(res.body.data.value).toBe('E2E标题'));
    });

    it('/config/group/basic (PUT) - 恢复 title', () => {
        return request(app.getHttpServer())
            .put('/config/set/basic.title')
            .set('Authorization', `Bearer ${token}`)
            .send({ group: 'basic', key: 'title', value: 'Shixi', type: 'string' })
            .expect(200);
    });
});
