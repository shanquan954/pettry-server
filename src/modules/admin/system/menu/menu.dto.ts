import { IntersectionType, OmitType } from '@nestjs/swagger';
import { Menu } from './menu.entity';

class UpdateMenuParentInfo {
  parentId: number
}

export class CreateMenuDto extends IntersectionType(OmitType(Menu, ['id', 'createTime', 'updateTime']), UpdateMenuParentInfo) { }

export class UpdateMenuDto extends IntersectionType(OmitType(Menu, ['id', 'createTime', 'updateTime']), UpdateMenuParentInfo) { }
