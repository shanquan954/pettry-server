import { HttpException, Injectable, OnModuleInit } from '@nestjs/common';
import { Menu } from '../../../../entities/admin/menu.entity';
import { plainToClass } from 'class-transformer';
import { In, TreeRepository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { PageOptionsDto } from '../../../../common/dto/page-options.dto';
import _ from 'lodash';
import { PaginatedResult } from '../../../../common/class/result.class';
import { CreateMenuDto, UpdateMenuDto } from './menu.dto';
import { DiscoveryService } from '@golevelup/nestjs-discovery';
import { MENU_PERMISSION, MenuOptions } from './menu.decorator';
import { MenuType } from './menu.enum';

@Injectable()
export class MenuService implements OnModuleInit {
  constructor(
    @InjectRepository(Menu)
    private readonly menuRepository: TreeRepository<Menu>,
    private readonly discoveryService: DiscoveryService,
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
        let menu: Menu;
        if (i === 0) {
          menu = await this.getMenuByPermission(
            permission,
            permission_discover.meta.name,
            type,
          );
        } else {
          const menu_parent = menusMap.get(p.slice(0, i).join(':'));
          menu = await this.getMenuByPermission(
            permission,
            permission_discover.meta.name,
            type,
            menu_parent,
          );
        }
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

  private getMenuTypeByIndex(index: number, length: number) {
    if (index === length - 1) {
      return MenuType.ACTION;
    } else if (index === length - 2) {
      return MenuType.MENU;
    } else {
      return MenuType.DIR;
    }
  }

  private async getMenuByPermission(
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

  /**
   * 创建菜单
   * @param createMenuDto
   */
  async create(createMenuDto: CreateMenuDto) {
    const menu: Menu = plainToClass(Menu, createMenuDto);
    await this.menuRepository.save(menu);
  }

  /**
   * 删除菜单
   * @param id
   */
  async delete(id: string) {
    const result = await this.menuRepository.delete(id);
    return result.affected > 0;
  }

  /**
   * 更新菜单
   * @param id
   * @param updateMenuDto
   */
  async update(id: number, updateMenuDto: UpdateMenuDto) {
    const menu = await this.menuRepository.findOneBy({ id });
    await this.menuRepository.save(menu, {
      data: plainToClass(Menu, updateMenuDto),
    });
  }

  /**
   * 查询菜单
   * @param id
   */
  async findOne(id: number) {
    const menu = await this.menuRepository.findOne({
      where: { id },
    });
    if (_.isEmpty(menu)) {
      throw new HttpException('菜单不存在', 404);
    }
    return menu;
  }

  /**
   * 分页查询菜单
   * @param pageOptionsDto
   */
  async findAll(
    pageOptionsDto: PageOptionsDto,
  ): Promise<PaginatedResult<Menu>> {
    const result = await this.menuRepository.find({
      skip: (pageOptionsDto.page - 1) * pageOptionsDto.limit,
      take: pageOptionsDto.limit,
    });
    return {
      list: result,
      pagination: {
        total: await this.menuRepository.count(),
        page: pageOptionsDto.page,
        size: pageOptionsDto.limit,
      },
    };
  }

  async findAllByIds(menus: number[]) {
    return this.menuRepository.findBy({ id: In(menus) });
  }

  async tree() {
    return this.menuRepository.findTrees();
  }

  async findAllPermission() {
    const menus = await this.menuRepository.find({ cache: true });
    return menus.map((item) => item.permission);
  }
}
