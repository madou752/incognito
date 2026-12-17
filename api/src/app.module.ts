import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthModule } from './health/health.module.js';
import { MessagesModule } from './messages/messages.module.js';
import { CreateTables } from './migrations/create-tables.js';
import { PseudonymsModule } from './pseudonyms/pseudonyms.module.js';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.POSTGRES_HOST,
      username: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      database: process.env.POSTGRES_DB,
      autoLoadEntities: true,
      migrations: [CreateTables],
      migrationsRun: true,
      uuidExtension: 'pgcrypto',
      installExtensions: false,
    }),
    PseudonymsModule,
    MessagesModule,
    HealthModule,
  ],
})
export class AppModule {}
