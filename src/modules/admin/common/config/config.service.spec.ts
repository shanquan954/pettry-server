import { ConfigService } from './config.service';
import { HttpException } from '@nestjs/common';

describe('ConfigService', () => {
  let service: ConfigService;
  const mockRepository: any = {
    find: jest.fn(),
    findOneBy: jest.fn(),
  };

  const mockDataSource: any = {
    transaction: jest.fn(async (cb: any) => cb({ delete: jest.fn(), save: jest.fn() })),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ConfigService(mockRepository, mockDataSource);
  });

  test('getConfigByGroup should throw if group empty', async () => {
    await expect(service.getConfigByGroup('')).rejects.toThrow(HttpException);
    await expect(service.getConfigByGroup('  ')).rejects.toThrow(HttpException);
  });

  test('getConfigByGroup should return repository results', async () => {
    const items = [{ id: 1, group: 'g1', key: 'k', value: 'v' }];
    mockRepository.find.mockResolvedValueOnce(items);
    const res = await service.getConfigByGroup('g1');
    expect(res).toBe(items);
    expect(mockRepository.find).toHaveBeenCalledWith({ where: { group: 'g1' } });
  });

  test('findOne should validate and throw 404 if not found', async () => {
    mockRepository.findOneBy.mockResolvedValueOnce(undefined);
    await expect(service.findOne('g.k')).rejects.toThrow(HttpException);
  });

  test('findOne should return config when found', async () => {
    const cfg = { id: 1, group: 'g', key: 'k', value: 'v' };
    mockRepository.findOneBy.mockResolvedValueOnce(cfg);
    const res = await service.findOne('g.k');
    expect(res).toBe(cfg);
  });

  test('saveConfigByGroup should call transaction and save', async () => {
    const group = 'g';
    const input = { config: [{ key: 'k', value: 'v' }] } as any;
    const called: any[] = [];
    mockDataSource.transaction = jest.fn(async (cb: any) => {
      const manager = {
        delete: jest.fn(async () => called.push('delete')),
        save: jest.fn(async () => called.push('save')),
      } as any;
      await cb(manager);
    });

    await service.saveConfigByGroup(group, input);
    expect(mockDataSource.transaction).toHaveBeenCalled();
    expect(called).toEqual(['delete', 'save']);
  });
});
