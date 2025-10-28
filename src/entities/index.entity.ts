import { Config } from "#/modules/admin/common/config/config.entity";
import { Storage } from "#/modules/admin/common/storage/storage.entity";
import { Dept } from "#/modules/admin/system/dept/dept.entity";
import { Menu } from "#/modules/admin/system/menu/menu.entity";
import { Role } from "#/modules/admin/system/role/role.entity";
import { User } from "#/modules/admin/system/user/user.entity";

export default [User, Role, Menu, Config, Storage, Dept]