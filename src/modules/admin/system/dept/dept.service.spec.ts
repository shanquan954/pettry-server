import { DeptService } from './dept.service';
import { HttpException } from '@nestjs/common';
import { Dept } from './dept.entity';

describe('DeptService', () => {
  let service: DeptService;
  const mockRepo: any = {
    findTrees: jest.fn(),
    findOneOrFail: jest.fn(),
    findOneBy: jest.fn(),
    save: jest.fn(),
    findBy: jest.fn(),
    findOne: jest.fn(),
  };

  const mockDataSource: any = {
    transaction: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new DeptService(mockRepo, mockDataSource);
  });

  test('findAll should return trees', async () => {
    const trees = [{ id: 1, name: 'd1' }];
    mockRepo.findTrees.mockResolvedValueOnce(trees);
    const res = await service.findAll();
    expect(res).toBe(trees);
  });

  test('findOne should throw when not exist', async () => {
    mockRepo.findOneOrFail.mockRejectedValueOnce(new Error('not found'));
    await expect(service.findOne(1)).rejects.toThrow(HttpException);
  });

  test('create should throw when parent not found', async () => {
    mockRepo.findOneBy.mockResolvedValueOnce(undefined);
    const dto: any = { name: 'n', parentId: 2 };
    await expect(service.create(dto)).rejects.toThrow(HttpException);
  });

  test('create should save and return id when ok without parent', async () => {
    const dto: any = { name: 'n', parentId: 0 };
    mockRepo.save.mockResolvedValueOnce({ id: 5 });
    const res = await service.create(dto);
    expect(res).toEqual({ id: 5 });
  });

  test('update should prevent self parent', async () => {
    mockRepo.findOneByOrFail = jest.fn().mockResolvedValueOnce({ id: 2 });
    await expect(service.update(2, { parentId: 2 } as any)).rejects.toThrow(HttpException);
  });

  test('update transaction should throw when parent missing', async () => {
    const dept = { id: 3, name: 'd' } as Dept;
    mockRepo.findOneByOrFail = jest.fn().mockResolvedValueOnce(dept);

    // simulate transaction manager
    mockDataSource.transaction = jest.fn(async (cb) => {
      const manager: any = {
        getTreeRepository: jest.fn(() => ({
          findOneBy: jest.fn().mockResolvedValue(undefined),
          findDescendants: jest.fn().mockResolvedValue([]),
          save: jest.fn(),
        })),
      };
      await cb(manager);
    });

    await expect(service.update(3, { parentId: 10 } as any)).rejects.toThrow(HttpException);
  });

  test('delete should throw when none found', async () => {
    mockRepo.findBy.mockResolvedValueOnce([]);
    await expect(service.delete({ ids: [1] } as any)).rejects.toThrow(HttpException);
  });

  test('delete should throw when has children', async () => {
    const dept = { id: 4, name: 'd4' } as any;
    mockRepo.findBy.mockResolvedValueOnce([dept]);
    mockDataSource.transaction = jest.fn(async (cb) => {
      const manager = {
        getRepository: jest.fn(() => ({
          findOne: jest.fn().mockResolvedValue({ id: 10 }),
        })),
      };
      await cb(manager);
    });

    await expect(service.delete({ ids: [4] } as any)).rejects.toThrow(HttpException);
  });

  test('delete should succeed when no children', async () => {
    const dept = { id: 6, name: 'd6' } as any;
    mockRepo.findBy.mockResolvedValueOnce([dept]);

    mockDataSource.transaction = jest.fn(async (cb) => {
      const manager = {
        getRepository: jest.fn(() => ({
          findOne: jest.fn().mockResolvedValue(undefined),
          save: jest.fn(),
          delete: jest.fn().mockResolvedValue({ affected: 1 }),
        })),
      };
      await cb(manager);
    });

    const res = await service.delete({ ids: [6] } as any);
    expect(res).toBe(1);
  });
});
