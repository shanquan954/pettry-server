import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../../../src/app.module';
import { loginAsAdmin, setApp } from '../../../shared/utils/test-helper';

describe('用户模块(CRUD 全覆盖)', () => {
    let app: INestApplication;
    let token: string;
    let userId: number;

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

    it('/users (POST) - 创建测试用户', async () => {
        const res = await request(app.getHttpServer())
            .post('/users')
            .set('Authorization', `Bearer ${token}`)
            .send({
                username: 'e2e_test_user',
                password: '123456',
                nickname: 'E2E测试用户',
                email: 'e2e@test.com',
                phone: '13845684562',
                status: 1,
                roles: [4],
                dept: [],
            })
            .expect(201);
        userId = res.body.data.id;
    });

    it('/users (GET) - 应在列表中找到刚创建的用户', () => {
        return request(app.getHttpServer())
            .get('/users')
            .set('Authorization', `Bearer ${token}`)
            .send({ page: 1, pageSize: 20 })
            .expect(200)
            .expect(res => {
                const user = res.body.data.items.find((u: any) => u.id === userId);
                expect(user).toBeDefined();
                expect(user.username).toBe('e2e_test_user');
            });
    });

    it('/users/info/{id} (GET) - 获取用户信息', () => {
        return request(app.getHttpServer())
            .get(`/users/info/${userId}`)
            .set('Authorization', `Bearer ${token}`)
            .expect(200)
            .expect(res => expect(res.body.data.id).toBe(userId));
    });

    it('/users/username-exists (GET) - 检测用户名存在', () => {
        return request(app.getHttpServer())
            .get('/users/username-exists')
            .set('Authorization', `Bearer ${token}`)
            .query({ username: 'e2e_test_user' })
            .expect(200)
            .expect(res => expect(res.body.data).toBe(true));
    });

    it('/users/{id} (PUT) - 更新用户', () => {
        return request(app.getHttpServer())
            .put(`/users/${userId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({ nickname: 'E2E用户(更新)' })
            .expect(200);
    });

    it('/users (DELETE) - 删除用户', () => {
        return request(app.getHttpServer())
            .delete('/users')
            .set('Authorization', `Bearer ${token}`)
            .send({ ids: [userId] })
            .expect(200)
            .expect(res => expect(res.body.data.affected).toBe(1));
    });

    it('删除后应 404', () => {
        return request(app.getHttpServer())
            .get(`/users/info/${userId}`)
            .set('Authorization', `Bearer ${token}`)
            .expect(404);
    });
});
