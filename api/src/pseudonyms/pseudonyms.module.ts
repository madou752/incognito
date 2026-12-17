import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Pseudonym } from './pseudonym.entity.js';
import { PseudonymsController } from './pseudonyms.controller.js';
import { PseudonymsService } from './pseudonyms.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Pseudonym])],
  controllers: [PseudonymsController],
  providers: [PseudonymsService],
  exports: [PseudonymsService],
})
export class PseudonymsModule {}
