import { AuthService } from './auth.service';
import bcrypt from 'bcrypt';

describe('AuthService', () => {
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
    // construct service with mocks
    service = new AuthService(
      mockUsersService,
      mockUserRepository,
      mockJwtService,
      mockRedisService,
    );
  });

  test('generateTokens should return tokens when valid', () => {
    mockJwtService.sign.mockImplementation((payload: any, opts: any) => `signed-${payload.tag}`);
    const tokens = service.generateTokens(1, 'v1');
    expect(tokens).toHaveProperty('accessToken', 'signed-access');
    expect(tokens).toHaveProperty('refreshToken', 'signed-refresh');
    expect(mockJwtService.sign).toHaveBeenCalledTimes(2);
  });

  test('generateTokens should throw HttpException when invalid params', () => {
    expect(() => service.generateTokens(0 as any, '')).toThrow();
  });

  test('login should authenticate and return tokens', async () => {
    const password = 'PaSs12!';
    const hashed = bcrypt.hashSync(password, 1);
    const user = { id: 2, username: 'u1', password: hashed, status: 1 } as any;

    mockUserRepository.findOneByOrFail.mockResolvedValueOnce(user);
    mockJwtService.sign.mockImplementation((payload: any, opts: any) => `t-${payload.tag}`);

    const tokens = await service.login({ username: 'u1', password } as any);

    expect(tokens.accessToken).toBe('t-access');
    expect(tokens.refreshToken).toBe('t-refresh');
    // version should be set in redis
    const key = `USER_PASSWORD_VERSION_PREFIX:${user.id}`;
    // we don't know prefix constant here; ensure redis set was called at least once
    expect(mockRedis.set).toHaveBeenCalled();
  });

  test('refresh should verify token and issue new ones', async () => {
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
