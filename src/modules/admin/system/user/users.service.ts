import { HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcrypt';
import _ from 'lodash';
import { Between, DataSource, In, Like, Not, Repository } from 'typeorm';
import { v4 } from 'uuid';
import { CreateResDto } from '../../../../common/dto/create.res.dto';
import { DeleteReqDto } from '../../../../common/dto/delete.req.dto';
import { PageOptionsReqDto } from '../../../../common/dto/page-options.req.dto';
import { PaginatedResult } from '../../../../common/dto/result.res.dto';
import { RedisService } from '../../../../shared/redis/redis.service';
import {
  USER_PASSWORD_VERSION_PREFIX
} from '../../auth/auth.constants';
import { Dept } from '../dept/dept.entity';
import { Role } from '../role/role.entity';
import { RoleService } from '../role/role.service';
import { CreateUserDto, UpdateUserDto } from './user.dto';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  private readonly selectFields: (keyof User)[] = [
    'id',
    'avatar',
    'username',
    'nickname',
    'email',
    'phone',
    'createTime',
    'updateTime',
    'status',
  ];

  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(Role) private readonly roleRepository: Repository<Role>,
    @InjectRepository(Dept) private readonly deptRepository: Repository<Dept>,
    private readonly roleService: RoleService,
    private readonly redisService: RedisService,
    private readonly dataSource: DataSource,
  ) { }

  /**
   * 分页查询用户
   * @param pageOptionsDto
   */
  async findAll(
    pageOptionsDto: PageOptionsReqDto,
    query: Record<string, any>,
  ): Promise<PaginatedResult<User>> {
    const where: Record<string, any> = {};
    if (query.username) {
      where.username = Like(`%${query.username}%`);
    }
    if (query.status) {
      where.status = query.status;
    }
    if (query.dept) {
      where.dept = { id: In(query.dept) };
    }
    if (query.startTime && query.endTime) {
      where.createTime = Between(new Date(query.startTime), new Date(query.endTime));
    }
    const items = await this.userRepository.find({
      where,
      select: this.selectFields,
      skip: (pageOptionsDto.page - 1) * pageOptionsDto.pageSize,
      take: pageOptionsDto.pageSize,
    });
    return {
      items,
      total: await this.userRepository.count(),
    };
  }

  /**
   * 查询用户
   * @param id
   */
  async findOne(id: number) {
    console.log(`user id: ${id}`);
    return await this.userRepository
      .findOneOrFail({
        where: { id },
        select: this.selectFields,
      })
      .catch(() => {
        throw new HttpException('用户不存在', 404);
      });
  }

  /**
   * 用户名是否存在
   * @param id
   * @param username
   * @returns
   */
  async usernameExists(id: number, username: string) {
    const where = { username };
    if (id) {
      Object.assign(where, { id: Not(id) });
    }
    return await this.userRepository.exists({ where });
  }

  private async validate(user: User) {
    const where = { username: user.username };
    if (user.id) {
      Object.assign(where, { id: Not(user.id) });
    }
    if (user.username && (await this.userRepository.exists({ where }))) {
      throw new HttpException('用户名已存在', 400);
    }
  }

  /**
   * 创建用户
   * @param createUserDto
   * @param full
   */
  async create(createUserDto: CreateUserDto, full: boolean): Promise<User>;
  async create(
    createUserDto: CreateUserDto,
    full?: false,
  ): Promise<CreateResDto>;
  async create(
    createUserDto: CreateUserDto,
    full: boolean = false,
  ): Promise<CreateResDto> {
    const user: User = _.assignIn(new User(), createUserDto);
    await this.validate(user);
    user.password = bcrypt.hashSync(user.password, 10);
    if (createUserDto.roles && _.isArray(createUserDto.roles) && createUserDto.roles.length > 0) {
      user.roles = await this.roleRepository.findBy({
        id: In(createUserDto.roles),
      });
    }
    if (createUserDto.dept && _.isArray(createUserDto.dept) && createUserDto.dept.length > 0) {
      user.dept = await this.deptRepository.findBy({
        id: In(createUserDto.dept),
      });
    }
    const savedUser = await this.userRepository.save(user);
    if (full) {
      return savedUser;
    }
    return {
      id: savedUser.id,
    };
  }

  /**
   * 更新用户
   * @param id
   * @param updateUserDto
   */
  async update(id: number, updateUserDto: UpdateUserDto) {
    const user = await this.userRepository.findOneBy({ id }).catch(() => {
      throw new HttpException('用户不存在', 404);
    });
    await this.validate(user);
    _.assignIn(user, updateUserDto);
    if (updateUserDto.roles && _.isArray(updateUserDto.roles) && updateUserDto.roles.length > 0) {
      user.roles = await this.roleRepository.findBy({
        id: In(updateUserDto.roles),
      });
    }
    if (updateUserDto.dept && _.isArray(updateUserDto.dept) && updateUserDto.dept.length > 0) {
      user.dept = await this.deptRepository.findBy({
        id: In(updateUserDto.dept),
      });
    }
    if (updateUserDto.password) {
      user.password = bcrypt.hashSync(updateUserDto.password, 10);
      const redis = this.redisService.getRedis();
      redis.set(USER_PASSWORD_VERSION_PREFIX + ':' + user.id, v4());
    }
    await this.userRepository.save(user);
  }

  /**
   * 删除用户 
   * @param deleteDto
   */
  async delete(deleteDto: DeleteReqDto) {
    const users = await this.userRepository.findBy({ id: In(deleteDto.ids) });
    let affected_total = 0;
    await this.dataSource.transaction(async (manager) => {
      for (const user of users) {
        if (
          _.isArray(user.roles) &&
          user.roles.find((role) => role.id === 1)
        ) {
          throw new HttpException('超级管理员不能删除', 403);
        }
        user.roles = [];
        await manager.getRepository(User).save(user);
        const result = await manager.getRepository(User).delete(user.id);
        affected_total += result.affected;
      }
    });
    return affected_total;
  }

  async findUserAuthCode(id: number) {
    const user = await this.userRepository
      .findOneOrFail({
        select: {
          id: true,
          roles: {
            id: true,
          },
        },
        where: { id },
        relations: ['roles'],
      })
      .catch(() => {
        throw new HttpException('用户不存在', 404);
      });
    const ids = user.roles.map((role) => role.id);
    if (_.isArray(user?.roles) && user.roles.length === 0) {
      return [];
    } else if (
      _.isArray(user?.roles) &&
      user.roles.find((role) => role.id === 1)
    ) {
      return await this.roleService.findRolesOwnMenus(ids, true);
    }
    return await this.roleService.findRolesOwnMenus(ids);
  }

  async verifyPassword(sub: number, password: string) {
    const user = await this.userRepository.findOneByOrFail({ id: sub });
    
    // 检查用户状态
    if (user.status === 0) {
      throw new HttpException('账户已被禁用', 403);
    }

    // 验证密码
    if (!bcrypt.compareSync(password, user.password)) {
      throw new HttpException('密码错误', 400);
    }
    return true;
  }

  async changePassword(sub: number, oldPassword: string, newPassword: string) {
    const user = await this.userRepository.findOneByOrFail({ id: sub });
    
    // 检查用户状态
    if (user.status === 0) {
      throw new HttpException('账户已被禁用，无法修改密码', 403);
    }

    // 验证旧密码
    if (!bcrypt.compareSync(oldPassword, user.password)) {
      throw new HttpException('原密码错误', 400);
    }

    // 验证新密码强度
    if (newPassword.length < 6) {
      throw new HttpException('新密码长度不能小于6位', 400);
    }

    // 更新密码
    await this.dataSource.transaction(async manager => {
      user.password = bcrypt.hashSync(newPassword, 10);
      await manager.save(User, user);

      // 生成新的密码版本，使所有旧令牌失效
      const newVersion = v4();
      const redis = this.redisService.getRedis();
      await redis.set(USER_PASSWORD_VERSION_PREFIX + ':' + user.id, newVersion);
    });

    return { message: '密码修改成功，请重新登录' };
  }
}
