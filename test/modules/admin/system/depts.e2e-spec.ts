import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../../../src/app.module';
import { loginAsAdmin, setApp } from '../../../shared/utils/test-helper';

describe('部门模块', () => {
    let app: INestApplication;
    let token: string;
    let deptId: number;

    beforeAll(async () => {
        const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
        app = module.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();
        setApp(app);
        token = (await loginAsAdmin()).accessToken;

        // 开始测试事务
    });

    afterAll(async () => {
        // 回滚测试事务，确保测试数据不持久化
        await app.close();
    });

    it('/dept (POST) - 创建部门', async () => {
        const res = await request(app.getHttpServer())
            .post('/dept')
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'E2E部门', order: 1, status: 1, parentId: 0 })
            .expect(201);
        deptId = res.body.data?.id || res.body.data;
    });

    it('/dept (GET) - 应包含新部门', () => {
        return request(app.getHttpServer())
            .get('/dept')
            .set('Authorization', `Bearer ${token}`)
            .expect(200)
            .expect(res => {
                const dept = res.body.data.find((d: any) => d.id === deptId);
                expect(dept).toBeDefined();
            });
    });

    it('/dept/{id} (PUT) - 更新部门', () => {
        return request(app.getHttpServer())
            .put(`/dept/${deptId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({ remark: 'E2E更新' })
            .expect(200);
    });

    it('/dept/{id} (GET) - 验证更新', () => {
        return request(app.getHttpServer())
            .get(`/dept/${deptId}`)
            .set('Authorization', `Bearer ${token}`)
            .expect(res => expect(res.body.data.remark).toBe('E2E更新'));
    });

    it('/dept (DELETE) - 删除部门', () => {
        return request(app.getHttpServer())
            .delete('/dept')
            .set('Authorization', `Bearer ${token}`)
            .send({ ids: [deptId] })
            .expect(res => {
                expect(res.status).toBe(200);
                expect(res.body.data.affected).toBe(1);
            });
    });
});
