import { MigrationInterface, QueryRunner } from "typeorm";

export class InsertMenuStorageDelete1762004398545 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            INSERT INTO "public"."menu" ("create_time", "update_time", "id", "name", "authCode", "type", "path", "component", "order", "status", "metaTitle", "metaIcon", "metaActiveIcon", "metaAffixTab", "metaAffixTabOrder", "metaAuthority", "metaBadge", "metaBadgeType", "metaBadgeVariants", "metaHideChildrenInMenu", "metaHideInBreadcrumb", "metaHideInMenu", "metaHideInTab", "metaIframeSrc", "metaIgnoreAccess", "metaKeepAlive", "metaLink", "metaOpenInNewWindow", "redirect", "parentId") VALUES ('2025-11-01 13:34:50.508867', '2025-11-01 13:34:50.508867', 31, 'StorageDelete', 'storage:delete', 'button', '', NULL, 0, 1, '删除', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 't', 't', 't', 't', NULL, 'f', NULL, NULL, NULL, NULL, 29);
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DELETE FROM "public"."menu" WHERE "id" = 31;
        `);
    }

}
