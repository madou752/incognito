import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PseudonymsModule } from '../pseudonyms/pseudonyms.module.js';
import { Message } from './message.entity.js';
import { MessagesController } from './messages.controller.js';
import { MessagesService } from './messages.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Message]), PseudonymsModule],
  controllers: [MessagesController],
  providers: [MessagesService],
})
export class MessagesModule {}
