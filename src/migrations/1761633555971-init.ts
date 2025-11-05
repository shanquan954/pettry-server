import { MigrationInterface, QueryRunner } from "typeorm";

/**
 * 初始化数据库表结构迁移
 * 创建所有基础表：config, storage, menu, role, user, dept 及其关联表
 * 
 * 注意：user 表创建时已包含最终结构：
 * - email 和 phone 字段为可选（可为 NULL）
 * - status 字段默认值为 1
 */
export class Init1761633555971 implements MigrationInterface {
    name = 'Init1761633555971'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "config" ("create_time" TIMESTAMP NOT NULL DEFAULT now(), "update_time" TIMESTAMP NOT NULL DEFAULT now(), "key" character varying NOT NULL, "type" character varying NOT NULL, "value" character varying, "group" character varying, CONSTRAINT "UQ_28171597c072564eb585eb5288e" UNIQUE ("group", "key"), CONSTRAINT "PK_cc86bfcee101ff44fdf0dee7d69" PRIMARY KEY ("key", "type"))`);
        await queryRunner.query(`CREATE TABLE "storage" ("create_time" TIMESTAMP NOT NULL DEFAULT now(), "update_time" TIMESTAMP NOT NULL DEFAULT now(), "id" SERIAL NOT NULL, "originalName" character varying NOT NULL, "path" character varying NOT NULL, "url" character varying NOT NULL, "size" integer NOT NULL, "mimetype" character varying NOT NULL, "storage" character varying NOT NULL, "hash" character varying NOT NULL, CONSTRAINT "PK_f9b67a9921474d86492aad2e027" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."menu_type_enum" AS ENUM('catalog', 'menu', 'button', 'link', 'embedded')`);
        await queryRunner.query(`CREATE TABLE "menu" ("create_time" TIMESTAMP NOT NULL DEFAULT now(), "update_time" TIMESTAMP NOT NULL DEFAULT now(), "id" SERIAL NOT NULL, "name" character varying NOT NULL, "authCode" character varying NOT NULL, "type" "public"."menu_type_enum" NOT NULL, "path" character varying DEFAULT '', "component" character varying, "order" integer NOT NULL DEFAULT '0', "status" integer NOT NULL DEFAULT '1', "metaTitle" character varying, "metaIcon" character varying, "metaActiveIcon" character varying, "metaAffixTab" boolean, "metaAffixTabOrder" integer, "metaAuthority" text, "metaBadge" character varying, "metaBadgeType" character varying, "metaBadgeVariants" character varying, "metaHideChildrenInMenu" boolean, "metaHideInBreadcrumb" boolean, "metaHideInMenu" boolean, "metaHideInTab" boolean, "metaIframeSrc" character varying, "metaIgnoreAccess" boolean, "metaKeepAlive" boolean, "metaLink" character varying, "metaOpenInNewWindow" boolean, "redirect" character varying, "parentId" integer, CONSTRAINT "PK_35b2a8f47d153ff7a41860cceeb" PRIMARY KEY ("id")); COMMENT ON COLUMN "menu"."type" IS '菜单类型'; COMMENT ON COLUMN "menu"."component" IS '组件'; COMMENT ON COLUMN "menu"."order" IS '排序'; COMMENT ON COLUMN "menu"."status" IS '状态'; COMMENT ON COLUMN "menu"."metaAffixTab" IS '是否固定tab'; COMMENT ON COLUMN "menu"."metaBadge" IS '徽标'; COMMENT ON COLUMN "menu"."metaBadgeType" IS '徽标类型'; COMMENT ON COLUMN "menu"."metaBadgeVariants" IS '徽标类型'; COMMENT ON COLUMN "menu"."metaHideChildrenInMenu" IS '是否隐藏子菜单'; COMMENT ON COLUMN "menu"."metaHideInBreadcrumb" IS '是否隐藏在面包屑中'; COMMENT ON COLUMN "menu"."metaHideInMenu" IS '是否隐藏在菜单中'; COMMENT ON COLUMN "menu"."metaHideInTab" IS '是否隐藏在标签页中'; COMMENT ON COLUMN "menu"."metaIgnoreAccess" IS '是否忽略权限'; COMMENT ON COLUMN "menu"."metaKeepAlive" IS '是否开启keep alive缓存'; COMMENT ON COLUMN "menu"."metaOpenInNewWindow" IS '是否新窗口打开'`);
        await queryRunner.query(`CREATE TABLE "role" ("create_time" TIMESTAMP NOT NULL DEFAULT now(), "update_time" TIMESTAMP NOT NULL DEFAULT now(), "id" SERIAL NOT NULL, "name" character varying NOT NULL, "remark" text DEFAULT '', "status" integer NOT NULL DEFAULT '1', CONSTRAINT "PK_b36bcfe02fc8de3c57a8b2391c2" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "user" ("create_time" TIMESTAMP NOT NULL DEFAULT now(), "update_time" TIMESTAMP NOT NULL DEFAULT now(), "id" SERIAL NOT NULL, "username" character varying NOT NULL, "password" character varying NOT NULL, "nickname" character varying NOT NULL, "avatar" character varying NOT NULL, "email" character varying, "phone" character varying, "status" integer NOT NULL DEFAULT '1', CONSTRAINT "UQ_78a916df40e02a9deb1c4b75edb" UNIQUE ("username"), CONSTRAINT "PK_cace4a159ff9f2512dd42373760" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "dept" ("create_time" TIMESTAMP NOT NULL DEFAULT now(), "update_time" TIMESTAMP NOT NULL DEFAULT now(), "id" SERIAL NOT NULL, "name" character varying NOT NULL, "remark" character varying, "order" integer NOT NULL DEFAULT '0', "status" integer NOT NULL DEFAULT '1', "parentId" integer, CONSTRAINT "PK_deff0441db275143073fd33362a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "roles_menus" ("roleId" integer NOT NULL, "menuId" integer NOT NULL, CONSTRAINT "PK_6f457cf93dd2d52e86a299651ed" PRIMARY KEY ("roleId", "menuId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_0ece158a25996e97c46c0b46af" ON "roles_menus" ("roleId") `);
        await queryRunner.query(`CREATE INDEX "IDX_b5f345522b16cc95e5d0ae9f3e" ON "roles_menus" ("menuId") `);
        await queryRunner.query(`CREATE TABLE "users_roles" ("userId" integer NOT NULL, "roleId" integer NOT NULL, CONSTRAINT "PK_a472bd14ea5d26f611025418d57" PRIMARY KEY ("userId", "roleId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_776b7cf9330802e5ef5a8fb18d" ON "users_roles" ("userId") `);
        await queryRunner.query(`CREATE INDEX "IDX_4fb14631257670efa14b15a3d8" ON "users_roles" ("roleId") `);
        await queryRunner.query(`CREATE TABLE "users_dept" ("userId" integer NOT NULL, "deptId" integer NOT NULL, CONSTRAINT "PK_848907dce000a82d1868c5ac8e8" PRIMARY KEY ("userId", "deptId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_acf24e12329ef0c6c7de0ae5b9" ON "users_dept" ("userId") `);
        await queryRunner.query(`CREATE INDEX "IDX_d941ba306ee0414c2fa6119f7a" ON "users_dept" ("deptId") `);
        await queryRunner.query(`CREATE TABLE "menu_closure" ("id_ancestor" integer NOT NULL, "id_descendant" integer NOT NULL, CONSTRAINT "PK_c81ac541666ce5929a897b1bae5" PRIMARY KEY ("id_ancestor", "id_descendant"))`);
        await queryRunner.query(`CREATE INDEX "IDX_2547be0cdfeccb9221c68976fd" ON "menu_closure" ("id_ancestor") `);
        await queryRunner.query(`CREATE INDEX "IDX_6a0038e7e00bb09a06ba3b1131" ON "menu_closure" ("id_descendant") `);
        await queryRunner.query(`CREATE TABLE "dept_closure" ("id_ancestor" integer NOT NULL, "id_descendant" integer NOT NULL, CONSTRAINT "PK_79346e3dd080eca5c5d3971be7e" PRIMARY KEY ("id_ancestor", "id_descendant"))`);
        await queryRunner.query(`CREATE INDEX "IDX_860e3855659f2244c2bf07f707" ON "dept_closure" ("id_ancestor") `);
        await queryRunner.query(`CREATE INDEX "IDX_ed283b3ca8d140be0c99cf4a4c" ON "dept_closure" ("id_descendant") `);
        await queryRunner.query(`ALTER TABLE "menu" ADD CONSTRAINT "FK_23ac1b81a7bfb85b14e86bd23a5" FOREIGN KEY ("parentId") REFERENCES "menu"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "dept" ADD CONSTRAINT "FK_889b72920d0e1dcb01aedbf2976" FOREIGN KEY ("parentId") REFERENCES "dept"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "roles_menus" ADD CONSTRAINT "FK_0ece158a25996e97c46c0b46af2" FOREIGN KEY ("roleId") REFERENCES "role"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "roles_menus" ADD CONSTRAINT "FK_b5f345522b16cc95e5d0ae9f3e3" FOREIGN KEY ("menuId") REFERENCES "menu"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "users_roles" ADD CONSTRAINT "FK_776b7cf9330802e5ef5a8fb18dc" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "users_roles" ADD CONSTRAINT "FK_4fb14631257670efa14b15a3d86" FOREIGN KEY ("roleId") REFERENCES "role"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "users_dept" ADD CONSTRAINT "FK_acf24e12329ef0c6c7de0ae5b9b" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "users_dept" ADD CONSTRAINT "FK_d941ba306ee0414c2fa6119f7a7" FOREIGN KEY ("deptId") REFERENCES "dept"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "menu_closure" ADD CONSTRAINT "FK_2547be0cdfeccb9221c68976fd7" FOREIGN KEY ("id_ancestor") REFERENCES "menu"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "menu_closure" ADD CONSTRAINT "FK_6a0038e7e00bb09a06ba3b11319" FOREIGN KEY ("id_descendant") REFERENCES "menu"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "dept_closure" ADD CONSTRAINT "FK_860e3855659f2244c2bf07f7070" FOREIGN KEY ("id_ancestor") REFERENCES "dept"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "dept_closure" ADD CONSTRAINT "FK_ed283b3ca8d140be0c99cf4a4c5" FOREIGN KEY ("id_descendant") REFERENCES "dept"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "dept_closure" DROP CONSTRAINT "FK_ed283b3ca8d140be0c99cf4a4c5"`);
        await queryRunner.query(`ALTER TABLE "dept_closure" DROP CONSTRAINT "FK_860e3855659f2244c2bf07f7070"`);
        await queryRunner.query(`ALTER TABLE "menu_closure" DROP CONSTRAINT "FK_6a0038e7e00bb09a06ba3b11319"`);
        await queryRunner.query(`ALTER TABLE "menu_closure" DROP CONSTRAINT "FK_2547be0cdfeccb9221c68976fd7"`);
        await queryRunner.query(`ALTER TABLE "users_dept" DROP CONSTRAINT "FK_d941ba306ee0414c2fa6119f7a7"`);
        await queryRunner.query(`ALTER TABLE "users_dept" DROP CONSTRAINT "FK_acf24e12329ef0c6c7de0ae5b9b"`);
        await queryRunner.query(`ALTER TABLE "users_roles" DROP CONSTRAINT "FK_4fb14631257670efa14b15a3d86"`);
        await queryRunner.query(`ALTER TABLE "users_roles" DROP CONSTRAINT "FK_776b7cf9330802e5ef5a8fb18dc"`);
        await queryRunner.query(`ALTER TABLE "roles_menus" DROP CONSTRAINT "FK_b5f345522b16cc95e5d0ae9f3e3"`);
        await queryRunner.query(`ALTER TABLE "roles_menus" DROP CONSTRAINT "FK_0ece158a25996e97c46c0b46af2"`);
        await queryRunner.query(`ALTER TABLE "dept" DROP CONSTRAINT "FK_889b72920d0e1dcb01aedbf2976"`);
        await queryRunner.query(`ALTER TABLE "menu" DROP CONSTRAINT "FK_23ac1b81a7bfb85b14e86bd23a5"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_ed283b3ca8d140be0c99cf4a4c"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_860e3855659f2244c2bf07f707"`);
        await queryRunner.query(`DROP TABLE "dept_closure"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_6a0038e7e00bb09a06ba3b1131"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_2547be0cdfeccb9221c68976fd"`);
        await queryRunner.query(`DROP TABLE "menu_closure"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_d941ba306ee0414c2fa6119f7a"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_acf24e12329ef0c6c7de0ae5b9"`);
        await queryRunner.query(`DROP TABLE "users_dept"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_4fb14631257670efa14b15a3d8"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_776b7cf9330802e5ef5a8fb18d"`);
        await queryRunner.query(`DROP TABLE "users_roles"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_b5f345522b16cc95e5d0ae9f3e"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_0ece158a25996e97c46c0b46af"`);
        await queryRunner.query(`DROP TABLE "roles_menus"`);
        await queryRunner.query(`DROP TABLE "dept"`);
        await queryRunner.query(`DROP TABLE "user"`);
        await queryRunner.query(`DROP TABLE "role"`);
        await queryRunner.query(`DROP TABLE "menu"`);
        await queryRunner.query(`DROP TYPE "public"."menu_type_enum"`);
        await queryRunner.query(`DROP TABLE "storage"`);
        await queryRunner.query(`DROP TABLE "config"`);
    }

}
