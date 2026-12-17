import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PseudonymsService } from '../pseudonyms/pseudonyms.service.js';
import { Message } from './message.entity.js';

function toResponse({ id, content, createdAt, pseudonym }: Message) {
  return { id, pseudonym: pseudonym.name, content, createdAt };
}

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message)
    private readonly messages: Repository<Message>,
    private readonly pseudonymsService: PseudonymsService,
  ) {}

  async create(token: string | undefined, content: string) {
    const pseudonym = await this.pseudonymsService.findByToken(token);
    const message = await this.messages.save(
      this.messages.create({ content, pseudonym }),
    );
    return toResponse(message);
  }

  async findAll(limit: number, offset: number) {
    const [messages, total] = await this.messages.findAndCount({
      relations: { pseudonym: true },
      order: { createdAt: 'DESC', id: 'DESC' },
      take: limit,
      skip: offset,
    });
    return { items: messages.map(toResponse), total };
  }
}
