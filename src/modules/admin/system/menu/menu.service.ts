import { DiscoveryService } from '@golevelup/nestjs-discovery';
import {
  BadRequestException,
  HttpException,
  Injectable
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import _ from 'lodash';
import { Brackets, DataSource, In, Not, TreeRepository } from 'typeorm';
import { DeleteReqDto } from '../../../../common/dto/delete.req.dto';
import { CreateMenuDto, UpdateMenuDto } from './menu.dto';
import { Menu } from './menu.entity';
import { MenuType } from './menu.enum';

@Injectable()
export class MenuService {
  constructor(
    @InjectRepository(Menu)
    private readonly menuRepository: TreeRepository<Menu>,
    private readonly discoveryService: DiscoveryService,
    private readonly dataSource: DataSource,
  ) { }

  async getRouters(authCodes: string[], parentId: number = null) {
    // 初始化查询构建器
    const queryBuilder = this.menuRepository
      .createQueryBuilder("menu")
      .where("menu.parentId " + (parentId === null ? "IS NULL" : "= :parentId"), { parentId }) // 优先使用 parentId 作为条件
      .andWhere("menu.status = :status", { status: 1 })
      .andWhere("menu.type != :type", { type: MenuType.Button }) // 排除按钮类型
      .andWhere(
        new Brackets(qb => {
          qb.where("menu.authCode IN (:...authCodes)", { authCodes }) // 只要满足 authCode 条件
            .orWhere("menu.metaIgnoreAccess = :ignore", { ignore: true }); // 允许无需权限
        })
      )
      .orderBy("menu.order", "DESC");

    // 执行查询
    const menus = await queryBuilder.getMany();

    // 为每个菜单递归加载子菜单
    for (const menu of menus) {
      menu.children = await this.getRouters(authCodes, menu.id);
    }

    menus.sort((a, b) => b.order - a.order);

    return menus;
  }

  routerFormat(item) {
    const menuItem = {};
    const meta: any = {};

    for (const key in item) {
      if (item[key] === null || item[key] === undefined || (key === 'children' && item[key].length === 0)) {
        continue;
      }
      if (key.startsWith('meta')) {
        const metaKey = _.camelCase(key.replace('meta', ''));
        meta[metaKey] = item[key];
      } else {
        menuItem[key] = item[key];
      }
    }

    if (Object.keys(meta).length > 0) {
      menuItem['meta'] = meta;
    }

    if (item.children && item.children.length > 0) {
      const children = [];
      for (const child of item.children) {
        const childItem = this.routerFormat(child);
        childItem['parentId'] = item.id;
        children.push(childItem);
      }
      menuItem['children'] = children;
    }

    return menuItem;
  }

  /**
   * 获取树形菜单
   * @param pid
   */
  async tree(pid: number = 0) {
    if (pid > 0) {
      return [
        await this.menuRepository.findDescendantsTree(await this.findOne(pid)),
      ];
    } else {
      return this.menuRepository.findTrees();
    }
  }

  sortTree(nodes: Menu[]): Menu[] {
    nodes.sort((a, b) => b.order - a.order) // 根据 'order' 字段排序
    return nodes.map(node => ({
      ...node,
      children: node.children ? this.sortTree(node.children) : [],
    })) as Menu[];
  }

  /**
   * 查询菜单
   * @param id
   */
  async findOne(id: number) {
    return await this.menuRepository
      .findOneOrFail({
        where: { id },
      })
      .catch(() => {
        throw new HttpException('菜单不存在', 404);
      });
  }

  /**
   * 菜单名称是否存在
   * @param name
   */
  async nameExists(id: number, name: string) {
    const where = { name };
    if (id) {
      Object.assign(where, { id: Not(id) });
    }
    return await this.menuRepository.exists({ where });
  }

  /**
   * 菜单路径是否存在
   * @param path
   */
  async pathExists(id: number, path: string) {
    const where = { path };
    if (id) {
      Object.assign(where, { id: Not(id) });
    }
    return await this.menuRepository.exists({ where });
  }

  private async validate(menu: Menu) {
    const where = { authCode: menu.authCode };
    if (menu.id) {
      Object.assign(where, { id: Not(menu.id) });
    }
    if (menu.authCode && (await this.menuRepository.exists({ where }))) {
      throw new BadRequestException('authCode重复');
    }
  }

  private process(menu: Menu) {
    if (!menu.type) {
      return
    }
    if (menu.type !== MenuType.DIR) {
      menu.redirect = null
    } else {
      menu.component = 'BasicLayout';
    }
    if (menu.type === MenuType.Link) {
      menu.component = 'IFrameView'
      menu.metaIframeSrc = ''
      menu.path = `/shixi-admin/${menu.name}`
    } else if (menu.type === MenuType.Button) {
      menu.component = null
      menu.metaHideInMenu = true;
      menu.metaHideInBreadcrumb = true;
      menu.metaHideChildrenInMenu = true;
      menu.metaHideInTab = true;
    } else if (menu.type === MenuType.Embedded) {
      menu.metaLink = ''
      menu.component = 'IFrameView'
    }
  }

  /**
   * 创建菜单
   * @param createMenuDto
   */
  async create(createMenuDto: CreateMenuDto) {
    const menu: Menu = _.assignIn(new Menu(), createMenuDto);
    await this.validate(menu);
    if (createMenuDto.parentId > 0) {
      menu.parent = await this.menuRepository.findOneBy({
        id: createMenuDto.parentId,
      });
    } else {
      menu.parent = null;
    }
    this.process(menu)
    const savedMenu = await this.menuRepository.save(menu);
    await this.dataSource.queryResultCache.remove(['mysql:cache:menu_permission']);
    return {
      id: savedMenu.id,
    };
  }

  /**
   * 更新菜单
   * @param id
   * @param updateMenuDto
   */
  async update(id: number, updateMenuDto: UpdateMenuDto) {
    const menu = await this.menuRepository.findOneByOrFail({ id }).catch(() => {
      throw new HttpException('菜单不存在', 404);
    });
    await this.validate(menu);
    _.assignIn(menu, updateMenuDto);
    if (updateMenuDto.parentId > 0) {
      menu.parent = await this.menuRepository
        .findOneByOrFail({
          id: updateMenuDto.parentId,
        })
        .catch(() => {
          throw new HttpException('父级菜单不存在', 404);
        });
    } else if (updateMenuDto.parentId) {
      menu.parent = null;
    }
    this.process(menu)
    await this.dataSource.queryResultCache.remove(['mysql:cache:menu_permission']);
    await this.menuRepository.save(menu);
  }

  /**
   * 删除菜单
   * @param deleteDto
   */
  async delete(deleteDto: DeleteReqDto) {
    const menus = await this.menuRepository.findBy({ id: In(deleteDto.ids) });
    let affected_total = 0;
    await this.dataSource.transaction(async (manager) => {
      for (const menu of menus) {
        menu.roles = [];
        menu.parent = null;
        menu.children = [];
        await manager.getRepository(Menu).save(menu);
        const result = await manager.getRepository(Menu).delete(menu.id);
        affected_total += result.affected;
      }
    });
    await this.dataSource.queryResultCache.remove(['mysql:cache:menu_permission']);
    return affected_total;
  }

  /**
   * 获取所有权限
   */
  async findAllPermission() {
    const menus = await this.menuRepository.find({
      cache: {
        id: 'mysql:cache:menu_permission',
        milliseconds: 1000 * 60,
      },
      select: ['authCode'],
      where: {
        authCode: Not(''),
      },
    });
    return menus.map((item) => item.authCode);
  }
}
