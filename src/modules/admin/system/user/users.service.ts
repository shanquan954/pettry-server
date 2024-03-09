import { HttpException, Injectable } from '@nestjs/common';
import { CreateUserDto, UpdateUserDto } from './user.dto';
import { User } from '../../../../entities/admin/user.entity';
import { DataSource, In, Not, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcrypt';
import { PageOptionsReqDto } from '../../../../common/dto/page-options.req.dto';
import _ from 'lodash';
import { PaginatedResult } from '../../../../common/dto/result.res.dto';
import { RoleService } from '../role/role.service';
import { Role } from '../../../../entities/admin/role.entity';
import {
  DEFAULT_ADMIN_PASSWORD,
  SUPER_ADMIN_ROLE_LABEL,
  USER_PASSWORD_VERSION_PREFIX,
} from '../../auth/auth.constants';
import { DeleteReqDto } from '../../../../common/dto/delete.req.dto';
import { CreateResDto } from '../../../../common/dto/create.res.dto';
import { v4 } from 'uuid';
import { RedisService } from '../../../../shared/redis/redis.service';

@Injectable()
export class UsersService {
  private readonly selectFields: (keyof User)[] = [
    'id',
    'avatar',
    'username',
    'nickname',
    'createTime',
    'updateTime',
  ];

  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(Role) private readonly roleRepository: Repository<Role>,
    private readonly roleService: RoleService,
    private readonly redisService: RedisService,
    private dataSource: DataSource,
  ) {}

  /**
   * 分页查询用户
   * @param pageOptionsDto
   */
  async findAll(
    pageOptionsDto: PageOptionsReqDto,
  ): Promise<PaginatedResult<User>> {
    const result = await this.userRepository.find({
      select: this.selectFields,
      skip: (pageOptionsDto.page - 1) * pageOptionsDto.limit,
      take: pageOptionsDto.limit,
    });
    return {
      list: result,
      pagination: {
        total: await this.userRepository.count(),
        page: pageOptionsDto.page,
        size: pageOptionsDto.limit,
      },
    };
  }

  /**
   * 查询用户
   * @param id
   */
  async findOne(id: number) {
    return await this.userRepository
      .findOneOrFail({
        where: { id },
        select: this.selectFields,
      })
      .catch(() => {
        throw new HttpException('用户不存在', 404);
      });
  }

  private async validate(user: User) {
    const where = { username: user.username };
    if (user.id) {
      Object.assign(where, { id: Not(user.id) });
    }
    if (user.username && (await this.userRepository.exist({ where }))) {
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
    if (_.isArray(createUserDto.roles) && createUserDto.roles.length > 0) {
      user.roles = await this.roleRepository.findBy({
        id: In(createUserDto.roles),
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
    if (_.isArray(updateUserDto.roles) && updateUserDto.roles.length > 0) {
      user.roles = await this.roleRepository.findBy({
        id: In(updateUserDto.roles),
      });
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
          user.roles.find((role) => role.label === SUPER_ADMIN_ROLE_LABEL)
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

  async findUserPermission(id: number) {
    const user = await this.userRepository
      .findOneOrFail({
        select: {
          id: true,
          roles: {
            id: true,
            label: true,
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
      user.roles.find((role) => role.label === SUPER_ADMIN_ROLE_LABEL)
    ) {
      return await this.roleService.findRolesOwnMenus(ids, true);
    }
    return await this.roleService.findRolesOwnMenus(ids);
  }

  async createSuperRoleIfNotPresent() {
    const role = await this.roleRepository.findOne({
      where: { label: SUPER_ADMIN_ROLE_LABEL },
      relations: ['users'],
    });
    if (_.isEmpty(role)) {
      const user = await this.create(
        {
          username: 'admin',
          password: DEFAULT_ADMIN_PASSWORD,
          nickname: '超级管理员',
          roles: [],
        },
        true,
      );
      await this.roleRepository.save({
        label: SUPER_ADMIN_ROLE_LABEL,
        name: 'SuperAdmin',
        users: [user],
      } as Role);
    } else if (_.isEmpty(role.users)) {
      const user = await this.create(
        {
          username: 'admin',
          password: DEFAULT_ADMIN_PASSWORD,
          nickname: '超级管理员',
          roles: [],
        },
        true,
      );
      role.users = [user];
      await this.roleRepository.save(role);
    }
  }

  async changePassword(sub: number, oldPassword: string, newPassword: string) {
    const user = await this.userRepository.findOneByOrFail({ id: sub });
    if (!bcrypt.compareSync(oldPassword, user.password)) {
      throw new HttpException('原密码错误', 400);
    }
    user.password = bcrypt.hashSync(newPassword, 10);
    await this.userRepository.save(user);
    const redis = this.redisService.getRedis();
    redis.set(USER_PASSWORD_VERSION_PREFIX + ':' + user.id, v4());
  }
}
