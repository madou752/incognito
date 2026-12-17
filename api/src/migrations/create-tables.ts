import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTables implements MigrationInterface {
  name = 'CreateTables1797508800000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE pseudonyms (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name varchar(20) NOT NULL,
        name_key varchar(20) NOT NULL UNIQUE,
        token_hash char(64) NOT NULL UNIQUE,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(`
      CREATE TABLE messages (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        pseudonym_id uuid NOT NULL REFERENCES pseudonyms (id),
        content text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(
      'CREATE INDEX messages_created_at_idx ON messages (created_at)',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE messages');
    await queryRunner.query('DROP TABLE pseudonyms');
  }
}
