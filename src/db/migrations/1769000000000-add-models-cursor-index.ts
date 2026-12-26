import { MigrationInterface, QueryRunner } from "typeorm";

export class AddModelsCursorIndex1769000000000 implements MigrationInterface {
    name = 'AddModelsCursorIndex1769000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create composite index for cursor-based pagination
        // Optimizes: WHERE status IN ('publish', 'inuse') ORDER BY updated_at DESC, id DESC
        // Partial index excludes soft-deleted records
        await queryRunner.query(`
            CREATE INDEX idx_models_active_cursor
            ON models (updated_at DESC, id DESC)
            WHERE status IN ('publish','inuse') 
            AND deleted_at IS NULL;
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX IF EXISTS "idx_models_active_cursor"`);
    }
}
