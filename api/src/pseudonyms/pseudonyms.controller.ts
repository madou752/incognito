import { Body, Controller, Post } from '@nestjs/common';
import { CreatePseudonymDto } from './create-pseudonym.dto.js';
import { PseudonymsService } from './pseudonyms.service.js';

@Controller('pseudonyms')
export class PseudonymsController {
  constructor(private readonly pseudonymsService: PseudonymsService) {}

  @Post()
  create(@Body() dto: CreatePseudonymDto) {
    return this.pseudonymsService.create(dto.name);
  }
}
