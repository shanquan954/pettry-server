import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../../src/app.module';
import { loginAsAdmin, setApp } from '../../shared/utils/test-helper';

describe('账户模块', () => {
    let app: INestApplication;
    let token: string;

    beforeAll(async () => {
        const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
        app = module.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();
        setApp(app);
        token = (await loginAsAdmin()).accessToken;
    }, 30000);

    afterAll(async () => {
        await app.close();
    });

    it('/account (GET) - 应获取 admin 个人信息', () => {
        return request(app.getHttpServer())
            .get('/account')
            .set('Authorization', `Bearer ${token}`)
            .expect(200)
            .expect(res => {
                expect(res.body.data.username).toBe('admin');
                expect(res.body.data.nickname).toBe('石溪');
            });
    });

    it('/account/permission (GET) - 应获取权限列表', () => {
        return request(app.getHttpServer())
            .get('/account/permission')
            .set('Authorization', `Bearer ${token}`)
            .expect(200)
            .expect(res => expect(Array.isArray(res.body.data)).toBe(true));
    });

    it('/account/change-password (PUT) - 应临时修改密码并恢复', async () => {
        await request(app.getHttpServer())
            .put('/account/change-password')
            .set('Authorization', `Bearer ${token}`)
            .send({ oldPassword: 'shanquan', newPassword: 'temp123456' })
            .expect(200);
        let newToken: string;
        await request(app.getHttpServer())
            .post('/auth/login')
            .send({ username: 'admin', password: 'temp123456' })
            .expect(res => { newToken = res.body.data.accessToken; });

        await request(app.getHttpServer())
            .put('/account/change-password')
            .set('Authorization', `Bearer ${newToken}`)
            .send({ oldPassword: 'temp123456', newPassword: 'shanquan' })
            .expect(200);

    });
});
