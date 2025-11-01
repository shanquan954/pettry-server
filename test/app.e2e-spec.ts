import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('首页模块', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  }, 30000);

  afterAll(async () => await app.close());

  it('/health (GET) - 应通过健康检查', () => {
    return request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect(res => expect(res.body.code).toBe(0));
  });
});