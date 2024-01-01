import { HttpException, Injectable } from '@nestjs/common';
import { CreateUserDto, UpdateUserDto } from './user.dto';
import { User } from '../../../../entities/admin/user.entity';
import { plainToClass } from 'class-transformer';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcrypt';
import { PageOptionsDto } from '../../../../common/dto/page-options.dto';
import _ from 'lodash';
import { PaginatedResult } from '../../../../common/class/result.class';
import { RoleService } from '../role/role.service';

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
    private readonly roleService: RoleService,
  ) {}

  /**
   * 创建用户
   * @param createUserDto
   */
  async create(createUserDto: CreateUserDto) {
    const user: User = plainToClass(User, createUserDto);
    user.password = bcrypt.hashSync(user.password, 10);
    if (await this.userRepository.findOneBy({ username: user.username })) {
      throw new HttpException('用户名已存在', 400);
    }
    await this.userRepository.save(user);
  }

  /**
   * 删除用户
   * @param id
   */
  async delete(id: string) {
    const result = await this.userRepository.delete(id);
    return result.affected > 0;
  }

  /**
   * 更新用户
   * @param id
   * @param updateUserDto
   */
  async update(id: number, updateUserDto: UpdateUserDto) {
    const user = await this.userRepository.findOneBy({ id });
    if (!_.isEmpty(updateUserDto.roles)) {
      user.roles = await this.roleService.findAllByIds(updateUserDto.roles);
    } else {
      user.roles = [];
    }
    await this.userRepository.save(user, {
      data: plainToClass(User, updateUserDto),
    });
  }

  /**
   * 查询用户
   * @param id
   */
  async findOne(id: number) {
    const user = await this.userRepository.findOne({
      where: { id },
      select: this.selectFields,
    });
    if (_.isEmpty(user)) {
      throw new HttpException('用户不存在', 404);
    }
    return user;
  }

  async findOneByUsername(username: string, withPassword: boolean = false) {
    const selectFields = [...this.selectFields];
    if (withPassword) {
      selectFields.push('password');
    }
    const user = await this.userRepository.findOne({
      where: { username },
      select: selectFields,
    });
    if (_.isEmpty(user)) {
      throw new HttpException('用户不存在', 404);
    }
    return user;
  }

  /**
   * 分页查询用户
   * @param pageOptionsDto
   */
  async findAll(
    pageOptionsDto: PageOptionsDto,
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
}
