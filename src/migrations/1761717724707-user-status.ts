import { MigrationInterface, QueryRunner } from "typeorm";

export class UserStatus1761717724707 implements MigrationInterface {
    name = 'UserStatus1761717724707'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" SET DEFAULT '1'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" DROP DEFAULT`);
    }

}
