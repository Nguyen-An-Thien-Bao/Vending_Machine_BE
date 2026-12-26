import { MigrationInterface, QueryRunner } from "typeorm";

export class AddProductsTable1768209220896 implements MigrationInterface {
    name = 'AddProductsTable1768209220896'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."products_state_enum" AS ENUM('ACTIVE', 'NEW', 'CHANGED', 'ARCHIVED')`);
        await queryRunner.query(`CREATE TABLE "products" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying(255) NOT NULL, "thumbnail" character varying(500) NOT NULL, "price" numeric(10,2) NOT NULL, "shape" character varying(100), "product_type" character varying(100) NOT NULL, "temperature" smallint NOT NULL DEFAULT '2', "start_date" date, "adv_url" character varying(500), "state" "public"."products_state_enum" NOT NULL DEFAULT 'ACTIVE', CONSTRAINT "PK_0806c755e0aca124e67c0cf6d7d" PRIMARY KEY ("id")); COMMENT ON COLUMN "products"."temperature" IS '1=HOT, 0=COLD, 2=NORMAL'`);
        await queryRunner.query(`ALTER TABLE "model_slot_products" ADD CONSTRAINT "FK_1fea41187e0fc791579a55cb90c" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "model_slot_products" DROP CONSTRAINT "FK_1fea41187e0fc791579a55cb90c"`);
        await queryRunner.query(`DROP TABLE "products"`);
        await queryRunner.query(`DROP TYPE "public"."products_state_enum"`);
    }

}
