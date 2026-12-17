import { Body, Controller, Get, Headers, Post, Query } from '@nestjs/common';
import { CreateMessageDto } from './create-message.dto.js';
import { ListMessagesDto } from './list-messages.dto.js';
import { MessagesService } from './messages.service.js';

@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  create(
    @Headers('x-pseudonym-token') token: string | undefined,
    @Body() dto: CreateMessageDto,
  ) {
    return this.messagesService.create(token, dto.content);
  }

  @Get()
  findAll(@Query() { limit, offset }: ListMessagesDto) {
    return this.messagesService.findAll(limit, offset);
  }
}
