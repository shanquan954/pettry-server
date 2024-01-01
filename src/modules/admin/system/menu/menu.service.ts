import { HttpException, Injectable, OnModuleInit } from '@nestjs/common';
import { Menu } from '../../../../entities/admin/menu.entity';
import { plainToClass } from 'class-transformer';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { PageOptionsDto } from '../../../../common/dto/page-options.dto';
import _ from 'lodash';
import { PaginatedResult } from '../../../../common/class/result.class';
import { CreateMenuDto, UpdateMenuDto } from './menu.dto';
import { DiscoveryService } from '@golevelup/nestjs-discovery';
import { PermissionOptions, PERMISSIONS } from '../../auth/auth.decorator';
import { MenuType } from './menu.enum';

@Injectable()
export class MenuService implements OnModuleInit {
  constructor(
    @InjectRepository(Menu) private readonly menuRepository: Repository<Menu>,
    private readonly discoveryService: DiscoveryService,
  ) {}

  async onModuleInit() {
    const permissions_discover =
      await this.discoveryService.controllerMethodsWithMetaAtKey<PermissionOptions>(
        PERMISSIONS,
      );
    const generatedMenu = await this.menuRepository.findBy({ generated: true });

    for (const permission_discover of permissions_discover) {
      // 获取名称
      const permissions = permission_discover.meta.permission.split(':');
      const menus: Menu[] = [];
      for (let i = 0; i < permissions.length; i++) {
        const permission = permissions.slice(0, i + 1).join(':');
        let menu = await this.menuRepository.findOneBy({ permission });
        if (!menu) {
          let parentId: number;
          let type: MenuType;
          let name: string = permission;
          if (menus.length > 0) {
            parentId = menus[menus.length - 1].id;
          } else {
            parentId = 0;
          }
          if (i === permissions.length - 1) {
            type = MenuType.ACTION;
            name = permission_discover.meta.name;
          } else if (i === permissions.length - 2) {
            type = MenuType.MENU;
          } else {
            type = MenuType.DIR;
          }
          menu = await this.menuRepository.save({
            permission,
            name,
            type,
            parentId,
            generated: true,
          });
        }
        _.remove(generatedMenu, (item) => item.id === menu.id);
        menus.push(menu);
      }
    }
    for (const menu of generatedMenu) {
      menu.roles = [];
      await this.menuRepository.save(menu);
      await this.menuRepository.delete(menu.id);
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
}
