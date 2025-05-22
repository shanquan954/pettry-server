import { HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import _ from 'lodash';
import { Between, DataSource, In, Like, Repository, TreeRepository } from 'typeorm';
import { DeleteReqDto } from '../../../../common/dto/delete.req.dto';
import { PageOptionsReqDto } from '../../../../common/dto/page-options.req.dto';
import { PaginatedResult } from '../../../../common/dto/result.res.dto';
import { Menu } from '../menu/menu.entity';
import { MenuService } from '../menu/menu.service';
import { CreateRoleDto, RoleListDto, UpdateRoleDto } from './role.dto';
import { Role } from './role.entity';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role) private readonly roleRepository: Repository<Role>,
    @InjectRepository(Menu)
    private readonly menuRepository: TreeRepository<Menu>,
    private readonly menuService: MenuService,
    private readonly dataSource: DataSource,
  ) { }

  /**
   * 分页查询角色
   * @param pageOptionsDto
   */
  async findAll(
    pageOptionsDto: PageOptionsReqDto,
    query: Record<string, any>,
  ): Promise<PaginatedResult<RoleListDto>> {
    const where: Record<string, any> = {};
    if (query.name) {
      where.name = Like(`%${query.name}%`);
    }
    if (query.status) {
      where.status = query.status;
    }
    if (query.remark) {
      where.remark = query.remark;
    }
    if (query.startTime && query.endTime) {
      where.createTime = Between(new Date(query.startTime), new Date(query.endTime));
    }
    const items = await this.roleRepository.find({
      where,
      order: {
        id: 'ASC',
      },
      skip: (pageOptionsDto.page - 1) * pageOptionsDto.pageSize,
      take: pageOptionsDto.pageSize,
      relations: ['menus'],
    });
    const roleList: RoleListDto[] = items.map((item) => {
      const roleItem = item as unknown as RoleListDto;
      if (roleItem.menus) {
        roleItem.menus = item.menus.map(menu => menu.id);
      }
      return roleItem;
    });
    return {
      items: roleList,
      total: await this.roleRepository.count(),
    };
  }

  /**
   * 查询角色
   * @param id
   */
  async findOne(id: number) {
    return await this.roleRepository
      .findOne({
        where: { id },
        relations: ['menus'],
      })
      .catch(() => {
        throw new HttpException('角色不存在', 404);
      });
  }

  private async validate(role: Role) { }

  /**
   * 创建角色
   * @param createRoleDto
   */
  async create(createRoleDto: CreateRoleDto) {
    const role: Role = _.assignIn(new Role(), createRoleDto);
    await this.validate(role);
    if (_.isArray(createRoleDto.menus) && createRoleDto.menus.length > 0) {
      role.menus = await this.menuRepository.findBy({
        id: In(createRoleDto.menus),
      });
    }
    const savedRole = await this.roleRepository.save(role);
    return {
      id: savedRole.id,
    };
  }

  /**
   * 更新角色
   * @param id
   * @param updateRoleDto
   */
  async update(id: number, updateRoleDto: UpdateRoleDto) {
    const role = await this.roleRepository.findOneBy({ id }).catch(() => {
      throw new HttpException('角色不存在', 404);
    });
    await this.validate(role);
    _.assignIn(role, updateRoleDto);
    if (_.isArray(updateRoleDto.menus)) {
      role.menus = updateRoleDto.menus.map(menu => {
        const menuEntity = new Menu();
        menuEntity.id = menu;
        return menuEntity;
      });
    }
    await this.roleRepository.save(role);
  }

  /**
   * 删除角色
   * @param deleteDto
   */
  async delete(deleteDto: DeleteReqDto) {
    const roles = await this.roleRepository.findBy({ id: In(deleteDto.ids) });
    let affected_total = 0;
    await this.dataSource.transaction(async (manager) => {
      for (const role of roles) {
        role.menus = [];
        role.users = [];
        await manager.getRepository(Role).save(role);
        const result = await manager.getRepository(Role).delete(role.id);
        affected_total += result.affected;
      }
    });
    return affected_total;
  }

  async findRolesOwnMenus(ids: number[], isSuper: boolean = false) {
    if (isSuper) {
      return this.menuService.findAllPermission();
    }
    const roles = await this.roleRepository.find({
      select: {
        id: true,
        menus: {
          authCode: true,
        },
      },
      where: { id: In(ids) },
      relations: ['menus'],
    });
    return roles
      .map((role) => role.menus)
      .map((menus) => menus)
      .flat()
      .map((menu) => menu.authCode);
  }
}
