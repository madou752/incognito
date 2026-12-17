import { createHash, randomBytes } from 'node:crypto';
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { Pseudonym } from './pseudonym.entity.js';

const PG_UNIQUE_VIOLATION = '23505';

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class PseudonymsService {
  constructor(
    @InjectRepository(Pseudonym)
    private readonly pseudonyms: Repository<Pseudonym>,
  ) {}

  async create(
    name: string,
  ): Promise<{ id: string; name: string; token: string }> {
    const token = randomBytes(32).toString('hex');
    try {
      const { id } = await this.pseudonyms.save(
        this.pseudonyms.create({
          name,
          nameKey: name.toLowerCase(),
          tokenHash: hashToken(token),
        }),
      );
      return { id, name, token };
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === PG_UNIQUE_VIOLATION
      ) {
        throw new ConflictException('Ce pseudonyme est déjà pris.');
      }
      throw error;
    }
  }

  async findByToken(token: string | undefined): Promise<Pseudonym> {
    const pseudonym = token
      ? await this.pseudonyms.findOneBy({ tokenHash: hashToken(token) })
      : null;
    if (!pseudonym) {
      throw new UnauthorizedException('Jeton absent ou invalide.');
    }
    return pseudonym;
  }
}
