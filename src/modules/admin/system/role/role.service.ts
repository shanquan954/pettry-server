import { HttpException, Injectable } from '@nestjs/common';
import { Role } from '../../../../entities/admin/role.entity';
import { plainToClass } from 'class-transformer';
import { In, Repository, TreeRepository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { PageOptionsReqDto } from '../../../../common/dto/page-options.req.dto';
import _ from 'lodash';
import { PaginatedResult } from '../../../../common/dto/result.res.dto';
import { CreateRoleDto, UpdateRoleDto } from './role.dto';
import { MenuService } from '../menu/menu.service';
import { Menu } from '../../../../entities/admin/menu.entity';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role) private readonly roleRepository: Repository<Role>,
    @InjectRepository(Menu)
    private readonly menuRepository: TreeRepository<Menu>,
    private readonly menuService: MenuService,
  ) {}

  /**
   * 创建角色
   * @param createRoleDto
   */
  async create(createRoleDto: CreateRoleDto) {
    const role: Role = plainToClass(Role, createRoleDto);
    if (!_.isEmpty(createRoleDto.menus)) {
      role.menus = await this.menuRepository.findBy({
        id: In(createRoleDto.menus),
      });
    }
    await this.roleRepository.save(role);
  }

  /**
   * 删除角色
   * @param id
   */
  async delete(id: string) {
    const result = await this.roleRepository.delete(id);
    return result.affected > 0;
  }

  /**
   * 更新角色
   * @param id
   * @param updateRoleDto
   */
  async update(id: number, updateRoleDto: UpdateRoleDto) {
    const role = await this.roleRepository.findOneBy({ id });
    if (!_.isEmpty(updateRoleDto.menus)) {
      role.menus = await this.menuRepository.findBy({
        id: In(updateRoleDto.menus),
      });
    } else {
      role.menus = [];
    }
    await this.roleRepository.save(role, {
      data: plainToClass(Role, updateRoleDto),
    });
  }

  /**
   * 查询角色
   * @param id
   */
  async findOne(id: number) {
    const role = await this.roleRepository.findOne({
      where: { id },
    });
    if (_.isEmpty(role)) {
      throw new HttpException('角色不存在', 404);
    }
    return role;
  }

  /**
   * 分页查询角色
   * @param pageOptionsDto
   */
  async findAll(
    pageOptionsDto: PageOptionsReqDto,
  ): Promise<PaginatedResult<Role>> {
    const result = await this.roleRepository.find({
      skip: (pageOptionsDto.page - 1) * pageOptionsDto.limit,
      take: pageOptionsDto.limit,
    });
    return {
      list: result,
      pagination: {
        total: await this.roleRepository.count(),
        page: pageOptionsDto.page,
        size: pageOptionsDto.limit,
      },
    };
  }

  async findAllByIds(roles: number[]) {
    return this.roleRepository.findBy({ id: In(roles) });
  }

  async findRolesOwnMenus(ids: number[], isSuper: boolean = false) {
    if (isSuper) {
      return this.menuService.findAllPermission();
    }
    const roles = await this.roleRepository.find({
      where: { id: In(ids) },
      relations: ['menus'],
    });
    return roles
      .map((role) => role.menus)
      .map((menus) => menus)
      .flat()
      .map((menu) => menu.permission);
  }
}
