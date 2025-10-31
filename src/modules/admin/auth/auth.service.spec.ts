import { AuthService } from './auth.service';
import bcrypt from 'bcrypt';

describe('认证服务 AuthService', () => {
  let service: AuthService;

  const mockUsersService: any = {};
  const mockUserRepository: any = {
    findOneByOrFail: jest.fn(),
    findOneBy: jest.fn(),
  };
  const mockJwtService: any = {
    sign: jest.fn(),
    verify: jest.fn(),
  };
  const redisStore: any = new Map<string, string>();
  const mockRedis: any = {
    get: jest.fn(async (key: string) => redisStore.get(key)),
    set: jest.fn(async (key: string, value: string) => redisStore.set(key, value)),
    del: jest.fn(async (key: string) => redisStore.delete(key)),
  };
  const mockRedisService: any = {
    getRedis: jest.fn(() => mockRedis),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // 使用 mock 构造服务实例
    service = new AuthService(
      mockUsersService,
      mockUserRepository,
      mockJwtService,
      mockRedisService,
    );
  });

  test('generateTokens - 有效参数应返回 access 和 refresh token', () => {
    mockJwtService.sign.mockImplementation((payload: any, opts: any) => `signed-${payload.tag}`);
    const tokens = service.generateTokens(1, 'v1');
    expect(tokens).toHaveProperty('accessToken', 'signed-access');
    expect(tokens).toHaveProperty('refreshToken', 'signed-refresh');
    expect(mockJwtService.sign).toHaveBeenCalledTimes(2);
  });

  test('generateTokens - 无效参数应抛出异常', () => {
    expect(() => service.generateTokens(0 as any, '')).toThrow();
  });

  test('login - 成功认证应返回 token 且在 redis 设置版本', async () => {
    const password = 'PaSs12!';
    const hashed = bcrypt.hashSync(password, 1);
    const user = { id: 2, username: 'u1', password: hashed, status: 1 } as any;

    mockUserRepository.findOneByOrFail.mockResolvedValueOnce(user);
    mockJwtService.sign.mockImplementation((payload: any, opts: any) => `t-${payload.tag}`);

    const tokens = await service.login({ username: 'u1', password } as any);

    expect(tokens.accessToken).toBe('t-access');
    expect(tokens.refreshToken).toBe('t-refresh');
    // 确保 redis.set 被调用以保存密码版本
    expect(mockRedis.set).toHaveBeenCalled();
  });

  test('refresh - 验证刷新令牌并签发新令牌', async () => {
    const payload = { sub: 2, version: 'v1', tag: 'refresh' } as any;
    mockJwtService.verify.mockReturnValueOnce(payload);
    mockUserRepository.findOneBy.mockResolvedValueOnce({ id: 2, status: 1 });
    mockRedis.get.mockResolvedValueOnce('v1');
    mockJwtService.sign.mockImplementation((p: any) => `s-${p.tag}`);

    const res = await service.refresh({ refresh_token: 'rt' } as any);
    expect(res).toHaveProperty('accessToken', 's-access');
    expect(res).toHaveProperty('refreshToken', 's-refresh');
  });
});
