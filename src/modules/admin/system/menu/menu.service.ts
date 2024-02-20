import {
  BadRequestException,
  HttpException,
  Injectable,
  OnModuleInit,
} from '@nestjs/common';
import { Menu } from '../../../../entities/admin/menu.entity';
import { DataSource, In, Not, TreeRepository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import _ from 'lodash';
import { CreateMenuDto, UpdateMenuDto } from './menu.dto';
import { DiscoveryService } from '@golevelup/nestjs-discovery';
import { MENU_PERMISSION, MenuOptions } from './menu.decorator';
import { MenuType } from './menu.enum';
import { DeleteReqDto } from '../../../../common/dto/delete.req.dto';

@Injectable()
export class MenuService implements OnModuleInit {
  constructor(
    @InjectRepository(Menu)
    private readonly menuRepository: TreeRepository<Menu>,
    private readonly discoveryService: DiscoveryService,
    private dataSource: DataSource,
  ) {}

  async onModuleInit() {
    const permissions_discover =
      await this.discoveryService.controllerMethodsWithMetaAtKey<MenuOptions>(
        MENU_PERMISSION,
      );
    const generatedMenu = await this.menuRepository.findBy({ generated: true });

    const menusMap = new Map<string, Menu>();

    for (const permission_discover of permissions_discover) {
      const p = permission_discover.meta.permission.split(':');
      let type: MenuType;
      for (let i = 0; i < p.length; i++) {
        type = this.getMenuTypeByIndex(i, p.length);
        const permission = p.slice(0, i + 1).join(':');
        const menu = await this.getOrCreateMenuIfNotExists(
          permission,
          i === p.length - 1 ? permission_discover.meta.name : permission,
          type,
          i === 0 ? null : menusMap.get(p.slice(0, i).join(':')),
        );
        menusMap.set(permission, menu);
        _.remove(generatedMenu, (item) => item.id === menu.id);
      }
    }
    for (const menu of generatedMenu) {
      menu.roles = [];
      menu.parent = null;
      menu.children = [];
      await this.menuRepository.save(menu);
      await this.menuRepository.delete(menu.id);
    }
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

  private async validate(menu: Menu) {
    const where = { permission: menu.permission };
    if (menu.id) {
      Object.assign(where, { id: Not(menu.id) });
    }
    if (menu.permission && (await this.menuRepository.exist({ where }))) {
      throw new BadRequestException('permission重复');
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
    }
    const savedMenu = await this.menuRepository.save(menu);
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
    } else if (updateMenuDto.parentId === 0) {
      menu.parent = null;
    }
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
        if (menu.generated) {
          throw new HttpException('系统菜单不允许删除', 403);
        }
        menu.roles = [];
        menu.parent = null;
        menu.children = [];
        await manager.getRepository(Menu).save(menu);
        const result = await manager.getRepository(Menu).delete(menu.id);
        affected_total += result.affected;
      }
    });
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
      select: ['permission'],
    });
    return menus.map((item) => item.permission);
  }

  /**
   * 根据当前下标获取菜单类型
   * @param index
   * @param length
   * @private
   */
  private getMenuTypeByIndex(index: number, length: number) {
    if (index === length - 1) {
      return MenuType.ACTION;
    } else if (index === length - 2) {
      return MenuType.MENU;
    } else {
      return MenuType.DIR;
    }
  }

  /**
   * 如果菜单不存在则创建
   * @param permission
   * @param name
   * @param type
   * @param parent
   * @private
   */
  private async getOrCreateMenuIfNotExists(
    permission: string,
    name: string,
    type: MenuType,
    parent: Menu = null,
  ) {
    const menu = await this.menuRepository.findOneBy({ permission });
    if (menu) {
      return menu;
    } else {
      return this.menuRepository.save({
        permission,
        name,
        type,
        parent,
        generated: true,
      });
    }
  }
}
