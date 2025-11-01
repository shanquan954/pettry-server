import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../../../src/app.module';
import { findMenuById, loginAsAdmin, setApp } from '../../../shared/utils/test-helper';

describe('菜单模块', () => {
    let app: INestApplication;
    let token: string;
    let menuId: number;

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

    it('/menu (POST) - 创建菜单', async () => {
        const res = await request(app.getHttpServer())
            .post('/menu')
            .set('Authorization', `Bearer ${token}`)
            .send({
                name: 'E2E测试菜单',
                authCode: 'e2e:test',
                type: 'menu',
                path: '/e2e-test',
                component: 'e2e-test.vue',
                order: 999,
                status: 1,
                parentId: 0,
                metaTitle: 'E2E测试',
                metaIcon: 'test',
                metaKeepAlive: true,
            })
            .expect(201);
        menuId = res.body.data.id;
    });

    it('/menu/tree (GET) - 应在树中找到菜单', () => {
        return request(app.getHttpServer())
            .get('/menu/tree?pid=0')
            .set('Authorization', `Bearer ${token}`)
            .expect(200)
            .expect(res => {
                const menu = findMenuById(res.body.data, menuId);
                expect(menu).toBeDefined();
            });
    });

    it('/menu/info/{id} (GET) - 获取菜单详情', () => {
        return request(app.getHttpServer())
            .get(`/menu/info/${menuId}`)
            .set('Authorization', `Bearer ${token}`)
            .expect(200);
    });

    it('/menu/name-exists (GET) - 名称应存在（排除自身）', () => {
        const encodedName = encodeURIComponent('E2E测试菜单');
        return request(app.getHttpServer())
            .get(`/menu/name-exists?name=${encodedName}&id=${menuId}`)
            .set('Authorization', `Bearer ${token}`)
            .expect(200)
            .expect(res => expect(res.body.data).toBe(false));
    });

    it('/menu/{id} (PUT) - 更新菜单', () => {
        return request(app.getHttpServer())
            .put(`/menu/${menuId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({ metaTitle: '已更新' })
            .expect(200);
    });

    it('/menu (DELETE) - 删除菜单', () => {
        return request(app.getHttpServer())
            .delete('/menu')
            .set('Authorization', `Bearer ${token}`)
            .send({ ids: [menuId] })
            .expect(res => {
                expect(res.status).toBe(200);
                expect(res.body.data.affected).toBe(1);
            });
    });
});
