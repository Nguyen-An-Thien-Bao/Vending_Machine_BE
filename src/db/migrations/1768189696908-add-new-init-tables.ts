import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNewInitTables1768189696908 implements MigrationInterface {
    name = 'AddNewInitTables1768189696908'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "permissions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "permission_code" character varying(100) NOT NULL, "permission_name" character varying(100) NOT NULL, "description" text, CONSTRAINT "UQ_f65dbbe5dc253ff51e8a1f894df" UNIQUE ("permission_code"), CONSTRAINT "PK_920331560282b8bd21bb02290df" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "role_permissions" ("role_id" uuid NOT NULL, "permission_id" uuid NOT NULL, "permission_code" character varying(100), CONSTRAINT "PK_25d24010f53bb80b78e412c9656" PRIMARY KEY ("role_id", "permission_id"))`);
        await queryRunner.query(`CREATE TABLE "roles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "role_code" character varying(100) NOT NULL, "role_name" character varying(100) NOT NULL, "description" text, CONSTRAINT "UQ_3feee96f9a604421f24496988db" UNIQUE ("role_code"), CONSTRAINT "PK_c1433d71a4838793a49dcad46ab" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."layouts_status_enum" AS ENUM('draft', 'ready', 'publish', 'inuse')`);
        await queryRunner.query(`CREATE TABLE "layouts" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying(100) NOT NULL, "created_by" character varying(255) NOT NULL, "status" "public"."layouts_status_enum" NOT NULL DEFAULT 'draft', "model_used" uuid, "apply_date" date NOT NULL, "rows" integer NOT NULL, "cols" integer NOT NULL, CONSTRAINT "UQ_081ee74205537e5e0dfa9d69a15" UNIQUE ("name", "created_by"), CONSTRAINT "PK_f2331b0ed523c5c349652fffc7e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "layout_slots" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "layout_id" uuid NOT NULL, "row_pos" integer NOT NULL, "col_pos" integer NOT NULL, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_6741fe1c25daf854a905854b34e" PRIMARY KEY ("id")); COMMENT ON COLUMN "layout_slots"."is_active" IS 'true=active, false=inactive'`);
        await queryRunner.query(`CREATE TABLE "labels" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying(255) NOT NULL, "created_by" character varying(255) NOT NULL, "thumbnail" character varying(255) NOT NULL, CONSTRAINT "PK_c0c4e97f76f1f3a268c7a70b925" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "layout_slot_mapping" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "model_slot_product_id" uuid, "layout_slot_id" uuid NOT NULL, "label_id" uuid, CONSTRAINT "REL_ca470eb8388117393355586fc4" UNIQUE ("model_slot_product_id"), CONSTRAINT "REL_1db119d48443d9c7d4620ec85a" UNIQUE ("layout_slot_id"), CONSTRAINT "PK_5feaf969c48dcb14c0defb57392" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "model_slot_products" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "model_slot_id" uuid NOT NULL, "product_id" uuid NOT NULL, CONSTRAINT "PK_6bf69875720097a706cf32328ec" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "model_slots" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "model_id" uuid NOT NULL, "row_pos" integer NOT NULL, "col_pos" integer NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "temperature" smallint NOT NULL DEFAULT '2', "product_type" character varying(50), "capacity" character varying(50), CONSTRAINT "PK_839daaf9134c6c01d7153c49ff6" PRIMARY KEY ("id")); COMMENT ON COLUMN "model_slots"."is_active" IS 'true=active, false=inactive'; COMMENT ON COLUMN "model_slots"."temperature" IS '1=HOT, 0=COLD, 2=NORMAL'`);
        await queryRunner.query(`CREATE TYPE "public"."models_status_enum" AS ENUM('draft', 'ready', 'publish', 'inuse')`);
        await queryRunner.query(`CREATE TABLE "models" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "code" character varying(100) NOT NULL, "name" character varying(100) NOT NULL, "status" "public"."models_status_enum" NOT NULL DEFAULT 'draft', "description" text, "row" integer NOT NULL, "col" integer NOT NULL, "created_by" character varying(255) NOT NULL, CONSTRAINT "UQ_models_name_created_by" UNIQUE ("name", "created_by"), CONSTRAINT "PK_ef9ed7160ea69013636466bf2d5" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "logs" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" character varying(255) NOT NULL, "module" character varying(100) NOT NULL, "activity" character varying(100) NOT NULL, "description" text, CONSTRAINT "PK_fb1b805f2f7795de79fa69340ba" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "role_permissions" ADD CONSTRAINT "FK_178199805b901ccd220ab7740ec" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "role_permissions" ADD CONSTRAINT "FK_17022daf3f885f7d35423e9971e" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "layouts" ADD CONSTRAINT "FK_d5a3b0e9900076b730843573838" FOREIGN KEY ("model_used") REFERENCES "models"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "layout_slots" ADD CONSTRAINT "FK_35b68b2601f15ccc792962cdf89" FOREIGN KEY ("layout_id") REFERENCES "layouts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "layout_slot_mapping" ADD CONSTRAINT "FK_ca470eb8388117393355586fc4d" FOREIGN KEY ("model_slot_product_id") REFERENCES "model_slot_products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "layout_slot_mapping" ADD CONSTRAINT "FK_1db119d48443d9c7d4620ec85ae" FOREIGN KEY ("layout_slot_id") REFERENCES "layout_slots"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "layout_slot_mapping" ADD CONSTRAINT "FK_6e19efd06e573af2ace15602181" FOREIGN KEY ("label_id") REFERENCES "labels"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "model_slot_products" ADD CONSTRAINT "FK_51f37ac9860819f884d3acb845d" FOREIGN KEY ("model_slot_id") REFERENCES "model_slots"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "model_slots" ADD CONSTRAINT "FK_0c9cf0908dbff5f0f47e4691740" FOREIGN KEY ("model_id") REFERENCES "models"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "model_slots" DROP CONSTRAINT "FK_0c9cf0908dbff5f0f47e4691740"`);
        await queryRunner.query(`ALTER TABLE "model_slot_products" DROP CONSTRAINT "FK_51f37ac9860819f884d3acb845d"`);
        await queryRunner.query(`ALTER TABLE "layout_slot_mapping" DROP CONSTRAINT "FK_6e19efd06e573af2ace15602181"`);
        await queryRunner.query(`ALTER TABLE "layout_slot_mapping" DROP CONSTRAINT "FK_1db119d48443d9c7d4620ec85ae"`);
        await queryRunner.query(`ALTER TABLE "layout_slot_mapping" DROP CONSTRAINT "FK_ca470eb8388117393355586fc4d"`);
        await queryRunner.query(`ALTER TABLE "layout_slots" DROP CONSTRAINT "FK_35b68b2601f15ccc792962cdf89"`);
        await queryRunner.query(`ALTER TABLE "layouts" DROP CONSTRAINT "FK_d5a3b0e9900076b730843573838"`);
        await queryRunner.query(`ALTER TABLE "role_permissions" DROP CONSTRAINT "FK_17022daf3f885f7d35423e9971e"`);
        await queryRunner.query(`ALTER TABLE "role_permissions" DROP CONSTRAINT "FK_178199805b901ccd220ab7740ec"`);
        await queryRunner.query(`DROP TABLE "logs"`);
        await queryRunner.query(`DROP TABLE "models"`);
        await queryRunner.query(`DROP TYPE "public"."models_status_enum"`);
        await queryRunner.query(`DROP TABLE "model_slots"`);
        await queryRunner.query(`DROP TABLE "model_slot_products"`);
        await queryRunner.query(`DROP TABLE "layout_slot_mapping"`);
        await queryRunner.query(`DROP TABLE "labels"`);
        await queryRunner.query(`DROP TABLE "layout_slots"`);
        await queryRunner.query(`DROP TABLE "layouts"`);
        await queryRunner.query(`DROP TYPE "public"."layouts_status_enum"`);
        await queryRunner.query(`DROP TABLE "roles"`);
        await queryRunner.query(`DROP TABLE "role_permissions"`);
        await queryRunner.query(`DROP TABLE "permissions"`);
    }

}
