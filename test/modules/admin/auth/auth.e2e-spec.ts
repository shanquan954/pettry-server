import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../../../src/app.module';
import { loginAsAdmin, refreshAuthToken, setApp } from '../../../shared/utils/test-helper';

describe('认证模块 - refresh_token 验证', () => {
    let app: INestApplication;
    let oldAccessToken: string;
    let newAccessToken: string;

    beforeAll(async () => {
        const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
        app = module.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();
        setApp(app);
    }, 30000);

    afterAll(async () => {
        await app.close();
    });

    it('/auth/login - 登录并记录旧 accessToken', async () => {
        const { accessToken } = await loginAsAdmin();
        oldAccessToken = accessToken;
        expect(oldAccessToken).toBeDefined();
    });

    it('/auth/refresh_token - 刷新 token 并获取新 accessToken', async () => {
        const _newAccessToken = await refreshAuthToken();
        expect(_newAccessToken).toBeDefined();
        expect(_newAccessToken).not.toBe(oldAccessToken); // 必须不同
        newAccessToken = _newAccessToken.accessToken;
    });

    it('使用新 accessToken 访问 /account - 应返回 200 + admin 信息', async () => {
        const response = await request(app.getHttpServer())
            .get('/account')
            .set('Authorization', `Bearer ${newAccessToken}`) // 使用最新 token
            .expect(200);

        expect(response.body.code).toBe(0);
        expect(response.body.data.username).toBe('admin');
        expect(response.body.data.nickname).toBe('石溪'); // 来自 public.sql
    });

    it('使用旧 accessToken 访问 /account - 应返回 401 (过期)', async () => {
        await request(app.getHttpServer())
            .get('/account')
            .set('Authorization', `Bearer ${oldAccessToken}`)
            .expect(401); // 必须失效
    });
});
