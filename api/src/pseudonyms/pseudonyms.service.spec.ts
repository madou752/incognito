import { createHash } from 'node:crypto';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { QueryFailedError, type Repository } from 'typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Pseudonym } from './pseudonym.entity.js';
import { PseudonymsService } from './pseudonyms.service.js';

const sha256 = (value: string) =>
  createHash('sha256').update(value).digest('hex');

describe('PseudonymsService', () => {
  const repository = {
    create: vi.fn((data: Partial<Pseudonym>) => data),
    save: vi.fn(),
    findOneBy: vi.fn(),
  };
  const service = new PseudonymsService(
    repository as unknown as Repository<Pseudonym>,
  );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns the token but stores only its hash', async () => {
    repository.save.mockResolvedValue({ id: 'id-1' });

    const result = await service.create('Alice');

    expect(result).toEqual({
      id: 'id-1',
      name: 'Alice',
      token: expect.stringMatching(/^[0-9a-f]{64}$/),
    });
    expect(repository.save).toHaveBeenCalledWith({
      name: 'Alice',
      nameKey: 'alice',
      tokenHash: sha256(result.token),
    });
  });

  it('turns a unique violation into a 409', async () => {
    repository.save.mockRejectedValue(
      new QueryFailedError(
        'INSERT',
        [],
        Object.assign(new Error('duplicate key'), { code: '23505' }),
      ),
    );

    await expect(service.create('Alice')).rejects.toThrow(ConflictException);
  });

  it('does not hide other database errors', async () => {
    const error = new Error('connection lost');
    repository.save.mockRejectedValue(error);

    await expect(service.create('Alice')).rejects.toBe(error);
  });

  it('finds a pseudonym by the hash of its token', async () => {
    const pseudonym = { id: 'id-1' };
    repository.findOneBy.mockResolvedValue(pseudonym);

    await expect(service.findByToken('secret')).resolves.toBe(pseudonym);
    expect(repository.findOneBy).toHaveBeenCalledWith({
      tokenHash: sha256('secret'),
    });
  });

  it('rejects an unknown token', async () => {
    repository.findOneBy.mockResolvedValue(null);

    await expect(service.findByToken('unknown')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejects a missing token without querying the database', async () => {
    await expect(service.findByToken(undefined)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(repository.findOneBy).not.toHaveBeenCalled();
  });
});
