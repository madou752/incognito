import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthController } from './health/health.controller.js';
import { Message } from './messages/message.entity.js';
import { MessagesController } from './messages/messages.controller.js';
import { MessagesService } from './messages/messages.service.js';
import { CreateTables } from './migrations/create-tables.js';
import { Pseudonym } from './pseudonyms/pseudonym.entity.js';
import { PseudonymsController } from './pseudonyms/pseudonyms.controller.js';
import { PseudonymsService } from './pseudonyms/pseudonyms.service.js';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.POSTGRES_HOST,
      username: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      database: process.env.POSTGRES_DB,
      entities: [Pseudonym, Message],
      migrations: [CreateTables],
      migrationsRun: true,
    }),
    TypeOrmModule.forFeature([Pseudonym, Message]),
  ],
  controllers: [PseudonymsController, MessagesController, HealthController],
  providers: [PseudonymsService, MessagesService],
})
export class AppModule {}
