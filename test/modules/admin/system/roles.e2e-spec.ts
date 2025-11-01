import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../../../src/app.module';
import { loginAsAdmin, setApp } from '../../../shared/utils/test-helper';

describe('角色模块', () => {
    let app: INestApplication;
    let token: string;
    let roleId: number;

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

    it('/role (POST) - 创建角色', async () => {
        const res = await request(app.getHttpServer())
            .post('/role')
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'E2E测试角色', order: 99, status: 1, remark: 'E2E', menus: [1, 2, 8] })
            .expect(201);
        roleId = res.body.data.id;
    });

    it('/role (GET) - 列表中应包含新角色', () => {
        return request(app.getHttpServer())
            .get('/role')
            .set('Authorization', `Bearer ${token}`)
            .send({ page: 1, pageSize: 10 })
            .expect(200)
            .expect(res => {
                const role = res.body.data.items.find((r: any) => r.id === roleId);
                expect(role).toBeDefined();
            });
    });

    it('/role/{id} (GET) - 获取角色详情', () => {
        return request(app.getHttpServer())
            .get(`/role/${roleId}`)
            .set('Authorization', `Bearer ${token}`)
            .expect(200);
    });

    it('/role/{id} (PUT) - 更新角色', () => {
        return request(app.getHttpServer())
            .put(`/role/${roleId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({ remark: '已更新' })
            .expect(200);
    });

    it('/role (DELETE) - 删除角色', () => {
        return request(app.getHttpServer())
            .delete('/role')
            .set('Authorization', `Bearer ${token}`)
            .send({ ids: [roleId] })
            .expect(res => {
                expect(res.status).toBe(200);
                expect(res.body.data.affected).toBe(1);
            });
    });
});
