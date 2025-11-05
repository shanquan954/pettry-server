import { MigrationInterface, QueryRunner } from "typeorm";

/**
 * 初始化数据迁移
 * 插入项目启动所需的基础数据：
 * - 配置数据（config）
 * - 部门数据（dept）及其闭包表数据
 * - 菜单数据（menu）及其闭包表数据，包括 StorageDelete 菜单项
 * - 角色数据（role）及其菜单权限关联
 * - 用户数据（user）及其角色、部门关联
 * - 存储数据（storage）
 */
export class InitData1761637126727 implements MigrationInterface {
    name = 'InitData1761637126727'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // 插入 config 数据
        await queryRunner.query(`
            INSERT INTO config (create_time, update_time, key, type, value, "group") VALUES
            ('2025-08-24 17:04:24.346854', '2025-08-24 17:04:24.346854', 'storageEngine', 'string', 'local', 'basic'),
            ('2025-08-24 17:04:24.406190', '2025-08-24 17:04:24.406190', 'title', 'string', 'Shixi', 'basic')
        `);

        // 插入 dept 数据
        await queryRunner.query(`
            INSERT INTO dept (create_time, update_time, id, name, remark, "order", "parentId", status) VALUES
            ('2025-04-15 22:13:57.080592', '2025-04-15 23:42:02.000000', 4, 'system', '111', 0, NULL, 1),
            ('2025-04-25 15:53:39.616475', '2025-04-25 15:53:39.616475', 7, 'bilibili', NULL, 0, NULL, 1)
        `);

        // 设置 dept 序列值
        await queryRunner.query(`SELECT setval('dept_id_seq', (SELECT MAX(id) FROM dept))`);

        // 插入 dept_closure 数据
        await queryRunner.query(`
            INSERT INTO dept_closure (id_ancestor, id_descendant) VALUES
            (4, 4),
            (7, 7)
        `);

        // 插入 menu 数据
        await queryRunner.query(`
            INSERT INTO menu (create_time, update_time, id, name, "authCode", type, path, component, "order", "metaTitle", "metaIcon", "metaActiveIcon", "metaAffixTab", "metaAffixTabOrder", "metaAuthority", "metaHideChildrenInMenu", "metaHideInBreadcrumb", "metaHideInMenu", "metaHideInTab", "metaIframeSrc", "metaIgnoreAccess", "metaKeepAlive", "metaLink", "metaOpenInNewWindow", redirect, "parentId", "metaBadge", "metaBadgeType", "metaBadgeVariants", status) VALUES
            ('2025-04-08 23:06:47.473283', '2025-04-26 14:21:33.000000', 1, 'system', 'system', 'catalog', '/system', 'BasicLayout', 1, 'system.title', 'ion:settings-outline', 'ion:settings-sharp', false, 1, NULL, NULL, NULL, NULL, false, NULL, false, NULL, NULL, NULL, '', NULL, '', 'normal', 'success', 1),
            ('2025-04-08 23:06:57.434906', '2025-04-25 14:22:09.000000', 2, 'system.menu.title', 'system:menu:tree', 'menu', '/system/menu', '/system/menu/list', 2, 'system.menu.title', 'carbon:menu', NULL, false, 1, NULL, NULL, NULL, NULL, false, NULL, false, NULL, NULL, NULL, NULL, 1, NULL, NULL, NULL, 1),
            ('2025-04-10 02:57:32.933626', '2025-04-25 14:59:47.000000', 8, 'role', 'system:role:list', 'menu', '/system/role', '/system/role/list', 1, 'system.role.title', 'ion:ios-people', NULL, false, NULL, NULL, NULL, NULL, NULL, false, NULL, false, true, NULL, NULL, NULL, 1, NULL, NULL, NULL, 1),
            ('2025-04-14 22:27:28.055071', '2025-04-25 14:59:07.682318', 11, 'MenuEdit', 'system:menu:update', 'button', '', '', 0, 'common.edit', NULL, NULL, NULL, NULL, NULL, true, true, true, true, NULL, false, NULL, NULL, NULL, NULL, 2, NULL, NULL, NULL, 1),
            ('2025-04-14 22:35:43.148078', '2025-04-14 22:35:43.148078', 12, 'MenuAdd', 'system:menu:create', 'button', '', '', 0, 'common.create', NULL, NULL, NULL, NULL, NULL, true, true, true, true, NULL, false, NULL, NULL, NULL, NULL, 2, NULL, NULL, NULL, 1),
            ('2025-04-14 22:36:57.079613', '2025-04-14 22:36:57.079613', 13, 'MenuDelete', 'system:menu:delete', 'button', '', '', 0, 'common.delete', NULL, NULL, NULL, NULL, NULL, true, true, true, true, NULL, false, NULL, NULL, NULL, NULL, 2, NULL, NULL, NULL, 1),
            ('2025-04-14 22:44:03.756158', '2025-04-25 14:59:34.655829', 14, 'RoleEdit', 'system:role:update', 'button', '', '', 0, 'common.edit', NULL, NULL, NULL, NULL, NULL, true, true, true, true, NULL, false, NULL, NULL, NULL, NULL, 8, NULL, NULL, NULL, 1),
            ('2025-04-14 22:44:30.446664', '2025-04-14 22:45:12.000000', 15, 'RoleCreate', 'system:role:create', 'button', '', '', 0, 'common.create', NULL, NULL, NULL, NULL, NULL, true, true, true, true, NULL, false, NULL, NULL, NULL, NULL, 8, NULL, NULL, NULL, 1),
            ('2025-04-14 22:44:58.876483', '2025-04-14 22:44:58.876483', 16, 'RoleDelete', 'system:role:delete', 'button', '', '', 0, 'common.delete', NULL, NULL, NULL, NULL, NULL, true, true, true, true, NULL, false, NULL, NULL, NULL, NULL, 8, NULL, NULL, NULL, 1),
            ('2025-04-15 19:30:10.437535', '2025-04-25 15:01:29.000000', 17, 'Dept', 'system:dept:list', 'menu', '/system/dept', '/system/dept/list', 0, 'system.dept.title', 'carbon:container-services', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, false, NULL, NULL, NULL, NULL, 1, NULL, NULL, NULL, 1),
            ('2025-04-16 00:47:55.589459', '2025-04-26 13:20:50.000000', 18, 'Dashboard', '', 'catalog', '/dashboard', 'BasicLayout', 10, 'page.dashboard.title', 'lucide:layout-dashboard', '', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, true, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 1),
            ('2025-04-16 01:05:23.769713', '2025-04-16 01:05:23.769713', 19, 'Analytics', '', 'menu', '/analytics', '/dashboard/analytics/index', 0, 'page.dashboard.analytics', 'lucide:area-chart', '', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, true, NULL, NULL, NULL, NULL, 18, NULL, NULL, NULL, 1),
            ('2025-04-16 01:06:26.927768', '2025-04-16 01:06:26.927768', 20, 'Workspace', '', 'menu', '/workspace', '/dashboard/workspace/index', 0, 'page.dashboard.workspace', 'carbon:workspace', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, true, NULL, NULL, NULL, NULL, 18, NULL, NULL, NULL, 1),
            ('2025-04-20 23:07:35.376719', '2025-04-25 15:11:55.000000', 21, 'User', 'system:user:list', 'menu', '/system/user', '/system/user/list', 0, 'system.user.title', 'carbon:user', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, false, NULL, NULL, NULL, NULL, 1, NULL, NULL, NULL, 1),
            ('2025-04-22 10:44:43.255905', '2025-04-25 15:32:02.000000', 22, 'Config', 'system:config', 'menu', '/system/config', '/system/config/index', 0, 'system.config.title', 'mdi:cogs', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, false, NULL, NULL, NULL, NULL, 1, NULL, NULL, NULL, 1),
            ('2025-04-25 15:07:06.039949', '2025-04-25 15:07:06.039949', 23, 'DeptUpdate', 'system:dept:update', 'button', '', NULL, 0, 'common.edit', NULL, NULL, NULL, NULL, NULL, true, true, true, true, NULL, false, NULL, NULL, NULL, NULL, 17, NULL, NULL, NULL, 1),
            ('2025-04-25 15:07:49.687811', '2025-04-25 15:07:49.687811', 24, 'DeptCreate', 'system:dept:create', 'button', '', NULL, 0, 'common.create', NULL, NULL, NULL, NULL, NULL, true, true, true, true, NULL, false, NULL, NULL, NULL, NULL, 17, NULL, NULL, NULL, 1),
            ('2025-04-25 15:09:01.448759', '2025-04-25 15:09:01.448759', 25, 'DeptDelete', 'system:dept:delete', 'button', '', NULL, 0, 'common.delete', NULL, NULL, NULL, NULL, NULL, true, true, true, true, NULL, false, NULL, NULL, NULL, NULL, 17, NULL, NULL, NULL, 1),
            ('2025-04-25 15:28:09.309827', '2025-04-26 13:39:13.000000', 26, 'UserUpdate', 'system:user:update', 'button', '', NULL, 0, 'common.edit', NULL, NULL, NULL, NULL, NULL, true, true, true, true, NULL, true, NULL, NULL, NULL, NULL, 21, NULL, NULL, NULL, 1),
            ('2025-04-25 15:29:19.201969', '2025-04-26 13:39:15.000000', 27, 'UserCreate', 'system:user:create', 'button', '', NULL, 0, 'common.create', NULL, NULL, NULL, NULL, NULL, true, true, true, true, NULL, true, NULL, NULL, NULL, NULL, 21, NULL, NULL, NULL, 1),
            ('2025-04-25 15:29:47.317466', '2025-04-26 13:38:53.000000', 28, 'UserDelete', 'system:user:delete', 'button', '', NULL, 0, 'common.delete', NULL, NULL, NULL, NULL, NULL, true, true, true, true, NULL, false, NULL, NULL, NULL, NULL, 21, NULL, NULL, NULL, 1),
            ('2025-04-28 11:15:16.248413', '2025-04-28 16:57:30.000000', 29, 'Storage', 'storage:list', 'menu', '/storage', '/storage/list', 0, 'storage.title', 'carbon:ibm-cloud-vpc-file-storage', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 1),
            ('2025-11-01 13:34:50.508867', '2025-11-01 13:34:50.508867', 31, 'StorageDelete', 'storage:delete', 'button', '', NULL, 0, '删除', NULL, NULL, NULL, NULL, NULL, true, true, true, true, NULL, false, NULL, NULL, NULL, NULL, 29, NULL, NULL, NULL, 1)
        `);

        // 设置 menu 序列值
        await queryRunner.query(`SELECT setval('menu_id_seq', (SELECT MAX(id) FROM menu))`);

        // 插入 menu_closure 数据
        await queryRunner.query(`
            INSERT INTO menu_closure (id_ancestor, id_descendant) VALUES
            (1, 1), (1, 2), (1, 8), (1, 11), (1, 12), (1, 13), (1, 14), (1, 15), (1, 16), (1, 17), (1, 21), (1, 22), (1, 23), (1, 24), (1, 25), (1, 26), (1, 27), (1, 28),
            (2, 2), (2, 11), (2, 12), (2, 13),
            (8, 8), (8, 14), (8, 15), (8, 16),
            (11, 11), (12, 12), (13, 13), (14, 14), (15, 15), (16, 16),
            (17, 17), (17, 23), (17, 24), (17, 25),
            (18, 18), (18, 19), (18, 20),
            (19, 19), (20, 20),
            (21, 21), (21, 26), (21, 27), (21, 28),
            (22, 22), (23, 23), (24, 24), (25, 25), (26, 26), (27, 27), (28, 28), (29, 29), (29, 31), (31, 31)
        `);

        // 插入 role 数据
        await queryRunner.query(`
            INSERT INTO role (create_time, update_time, id, name, status, remark) VALUES
            ('2025-04-08 22:54:15.931462', '2025-04-14 21:13:02.000000', 1, 'SuperAdmin', 1, ' '),
            ('2025-04-25 15:53:04.586123', '2025-04-25 15:53:04.586123', 4, 'common', 1, NULL)
        `);

        // 设置 role 序列值
        await queryRunner.query(`SELECT setval('role_id_seq', (SELECT MAX(id) FROM role))`);

        // 插入 roles_menus 数据
        await queryRunner.query(`
            INSERT INTO roles_menus ("roleId", "menuId") VALUES
            (4, 1), (4, 2), (4, 8), (4, 11), (4, 13), (4, 14), (4, 15), (4, 16), (4, 17), (4, 18), (4, 19), (4, 20), (4, 21), (4, 23), (4, 24), (4, 25), (4, 26), (4, 27), (4, 28), (4, 29), (4, 31)
        `);

        // 插入 storage 数据
        await queryRunner.query(`
            INSERT INTO storage (create_time, update_time, id, "originalName", path, size, mimetype, storage, hash, url) VALUES
            ('2025-04-28 09:59:31.385012', '2025-04-28 09:59:31.385012', 1, '6begn7vt6dy9ff06t420o1ub9j3pzge.png', 'upload/20250428/f1764b2c-327f-4f20-a7bd-df6788c9a06b.png', 177557, 'image/png', 'local', '69064363fba388d4bf8e74c3aee4381b', 'http://localhost:3000/upload/20250428/f1764b2c-327f-4f20-a7bd-df6788c9a06b.png'),
            ('2025-04-28 10:00:26.012373', '2025-04-28 10:00:26.012373', 2, 'nestjs.png', 'upload/20250428/cb44a1fe-375f-4a09-82cd-8e51a0613129.png', 4951, 'image/png', 'local', '4499c29fb55324fefcd91fc89bf197d9', 'http://localhost:3000/upload/20250428/cb44a1fe-375f-4a09-82cd-8e51a0613129.png'),
            ('2025-05-22 17:46:36.961414', '2025-05-22 17:46:36.961414', 3, '1676460661_Sprite-0006.png', 'upload/20250522/c43da3f5-fe41-483d-808a-35028ea7f87a.png', 5640, 'image/png', 'local', '51921a267230d013d91b9c724c8519c2', 'http://localhost:3000/upload/20250522/c43da3f5-fe41-483d-808a-35028ea7f87a.png')
        `);

        // 设置 storage 序列值
        await queryRunner.query(`SELECT setval('storage_id_seq', (SELECT MAX(id) FROM storage))`);

        // 插入 user 数据
        await queryRunner.query(`
            INSERT INTO "user" (create_time, update_time, id, username, password, nickname, avatar, email, phone, status) VALUES
            ('2025-04-08 22:54:15.882824', '2025-04-28 11:56:49.000000', 1, 'admin', '$2b$10$0Yx4r/kSZT0ZbIlqslWnpOfs6E5GaNylpPiGO9MEG6Phzs3JeBNrO', '石溪', 'http://localhost:3000/upload/20250428/f1764b2c-327f-4f20-a7bd-df6788c9a06b.png', '2375768084@qq.com', '13869507923', 1),
            ('2025-04-24 18:02:35.758948', '2025-04-25 14:12:26.000000', 5, 'shixi', '$2b$10$A02zl60fNeePL/OC3kLfvO14JVJa89hvxfdoR8dOkr1QRXT2zQT16', 'Shixi', 'http://localhost:3000/upload/20250424/d1fe12a4-7316-4ece-92ec-78776fa2f408.png', '', '', 1)
        `);

        // 设置 user 序列值
        await queryRunner.query(`SELECT setval('user_id_seq', (SELECT MAX(id) FROM "user"))`);

        // 插入 users_dept 数据
        await queryRunner.query(`
            INSERT INTO users_dept ("userId", "deptId") VALUES
            (5, 4)
        `);

        // 插入 users_roles 数据
        await queryRunner.query(`
            INSERT INTO users_roles ("userId", "roleId") VALUES
            (1, 1),
            (5, 4)
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // 删除所有数据（按依赖关系反向删除）
        await queryRunner.query(`DELETE FROM users_roles`);
        await queryRunner.query(`DELETE FROM users_dept`);
        await queryRunner.query(`DELETE FROM "user"`);
        await queryRunner.query(`DELETE FROM storage`);
        await queryRunner.query(`DELETE FROM roles_menus`);
        await queryRunner.query(`DELETE FROM role`);
        await queryRunner.query(`DELETE FROM menu_closure`);
        await queryRunner.query(`DELETE FROM menu`);
        await queryRunner.query(`DELETE FROM dept_closure`);
        await queryRunner.query(`DELETE FROM dept`);
        await queryRunner.query(`DELETE FROM config`);
    }
}