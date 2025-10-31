import { DiscoveryService } from '@golevelup/nestjs-discovery';
import {
  BadRequestException,
  HttpException,
  Injectable,
  NotFoundException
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
    const queryBuilder = this.menuRepository
      .createQueryBuilder("menu")
      .where("menu.parentId " + (parentId === null ? "IS NULL" : "= :parentId"), { parentId })
      .andWhere("menu.status = :status", { status: 1 })
      .andWhere("menu.type != :type", { type: MenuType.Button })
      .andWhere(
        new Brackets(qb => {
          qb.where("menu.authCode IN (:...authCodes)", { authCodes })
            .orWhere("menu.metaIgnoreAccess = :ignore", { ignore: true });
        })
      )
      .orderBy("menu.order", "DESC");

    const menus = await queryBuilder.getMany();

    // 递归加载子菜单并应用排序
    for (const menu of menus) {
      menu.children = await this.getRouters(authCodes, menu.id);
    }

    return menus.sort((a, b) => b.order - a.order);

    return menus;
  }

  routerFormat(item: Menu): Record<string, any> {
    const menuItem: Record<string, any> = {};
    const meta: Record<string, any> = {};

    for (const [key, value] of Object.entries(item)) {
      if (value === null || value === undefined || (key === 'children' && Array.isArray(value) && value.length === 0)) {
        continue;
      }
      if (key.startsWith('meta')) {
        const metaKey = _.camelCase(key.replace('meta', ''));
        meta[metaKey] = value;
      } else {
        menuItem[key] = value;
      }
    }

    if (Object.keys(meta).length > 0) {
      menuItem.meta = meta;
    }

    if (item.children?.length > 0) {
      menuItem.children = item.children.map(child => {
        const childItem = this.routerFormat(child);
        childItem.parentId = item.id;
        return childItem;
      });
    }

    return menuItem;
  }

  /**
   * 获取树形菜单
   */
  async tree(pid: number = 0): Promise<Menu[]> {
    if (pid > 0) {
      const menu = await this.findOne(pid);
      return [await this.menuRepository.findDescendantsTree(menu)];
    }
    return this.menuRepository.findTrees();
  }

  private sortTree(nodes: Menu[]): Menu[] {
    return nodes
      .sort((a, b) => b.order - a.order)
      .map(node => ({
        ...node,
        children: node.children ? this.sortTree(node.children) : [],
      }));
  }

  /**
   * 查询单个菜单
   */
  async findOne(id: number): Promise<Menu> {
    try {
      return await this.menuRepository.findOneByOrFail({ id });
    } catch {
      throw new NotFoundException('菜单不存在');
    }
  }

  /**
   * 检查菜单名称是否存在
   */
  async nameExists(id: number | null, name: string): Promise<boolean> {
    const where: any = { name };
    if (id) {
      where.id = Not(id);
    }
    return await this.menuRepository.exists({ where });
  }

  /**
   * 检查菜单路径是否存在
   */
  async pathExists(id: number | null, path: string): Promise<boolean> {
    const where: any = { path };
    if (id) {
      where.id = Not(id);
    }
    return await this.menuRepository.exists({ where });
  }

  private async validateMenu(menu: Partial<Menu>): Promise<void> {
    if (!menu.authCode) return;

    const where: any = { authCode: menu.authCode };
    if (menu.id) {
      where.id = Not(menu.id);
    }
    
    if (await this.menuRepository.exists({ where })) {
      throw new BadRequestException('权限代码已存在');
    }
  }

  private processMenuType(menu: Partial<Menu>): void {
    if (!menu.type) return;

    if (menu.type !== MenuType.DIR) {
      menu.redirect = null;
    } else {
      menu.component = 'BasicLayout';
    }

    switch (menu.type) {
      case MenuType.Link:
        menu.component = 'IFrameView';
        menu.metaIframeSrc = '';
        menu.path = `/shixi-admin/${menu.name}`;
        break;
      case MenuType.Button:
        menu.component = null;
        menu.metaHideInMenu = true;
        menu.metaHideInBreadcrumb = true;
        menu.metaHideChildrenInMenu = true;
        menu.metaHideInTab = true;
        break;
      case MenuType.Embedded:
        menu.metaLink = '';
        menu.component = 'IFrameView';
        break;
    }
  }

  /**
   * 创建菜单
   */
  async create(createMenuDto: CreateMenuDto): Promise<{ id: number }> {
    const menu = new Menu();
    Object.assign(menu, createMenuDto);

    await this.validateMenu(menu);

    if (createMenuDto.parentId > 0) {
      menu.parent = await this.findOne(createMenuDto.parentId);
    }

    this.processMenuType(menu);
    const savedMenu = await this.menuRepository.save(menu);
    await this.clearMenuCache();

    return { id: savedMenu.id };
  }

  /**
   * 更新菜单
   */
  async update(id: number, updateMenuDto: UpdateMenuDto): Promise<void> {
    const menu = await this.findOne(id);
    await this.validateMenu({ ...menu, ...updateMenuDto });

    Object.assign(menu, updateMenuDto);

    if (updateMenuDto.parentId !== undefined) {
      if (updateMenuDto.parentId > 0) {
        menu.parent = await this.findOne(updateMenuDto.parentId);
      } else {
        menu.parent = null;
      }
    }

    this.processMenuType(menu);
    await this.menuRepository.save(menu);
    await this.clearMenuCache();
  }

  /**
   * 删除菜单
   */
  async delete(deleteDto: DeleteReqDto): Promise<number> {
    const menus = await this.menuRepository.findBy({ id: In(deleteDto.ids) });
    let affectedTotal = 0;

    await this.dataSource.transaction(async (manager) => {
      for (const menu of menus) {
        // 清除关联
        menu.roles = [];
        menu.parent = null;
        menu.children = [];
        
        await manager.getRepository(Menu).save(menu);
        const result = await manager.getRepository(Menu).delete(menu.id);
        affectedTotal += result.affected ?? 0;
      }
    });

    await this.clearMenuCache();
    return affectedTotal;
  }

  /**
   * 获取所有权限
   */
  async findAllPermission(): Promise<string[]> {
    const menus = await this.menuRepository.find({
      cache: {
        id: 'mysql:cache:menu_permission',
        milliseconds: 60000, // 1 minute
      },
      select: ['authCode'],
      where: {
        authCode: Not(''),
      },
    });

    return menus.map(item => item.authCode);
  }

  private async clearMenuCache(): Promise<void> {
    await this.dataSource.queryResultCache.remove(['mysql:cache:menu_permission']);
  }
}
