import { NotFoundException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Application } from './entities/application.entity.js';
import { ApplicationsService } from './applications.service.js';

interface Row {
  id: number;
  userId: number;
  company: string;
}

// Фейковый репозиторий: настоящая фильтрация по переданным полям
function createFakeRepo(rows: Row[]) {
  const matches = (row: Row, where: Partial<Row>) =>
    Object.entries(where).every(([key, value]) => row[key as keyof Row] === value);

  return {
    findOneBy: vi.fn(async (where: Partial<Row>) => rows.find((r) => matches(r, where)) ?? null),
    find: vi.fn(async (opts: { where: Partial<Row>; }) => rows.filter((r) => matches(r, opts.where))),
    create: vi.fn((data: Partial<Row>) => data),
    save: vi.fn(async (item: unknown) => item),
    remove: vi.fn(async (item: unknown) => item),
  };
}

describe('ApplicationsService: access to other users data', () => {
  const rows: Row[] = [
    { id: 1, userId: 1, company: 'Acme' },
    { id: 2, userId: 1, company: 'Globex' },
    { id: 3, userId: 2, company: 'Initech' },
  ];
  let repo: ReturnType<typeof createFakeRepo>;
  let service: ApplicationsService;

  beforeEach(() => {
    repo = createFakeRepo(rows);
    service = new ApplicationsService(repo as unknown as Repository<Application>);
  });

  it('findAll: returns only the owner’s applications', async () => {
    const result = await service.findAll(1);

    expect(result.map((r) => r.id)).toEqual([1, 2]);
  });

  it('findOne: returns own application', async () => {
    const result = await service.findOne(1, 1);

    expect(result.company).toBe('Acme');
  });

  it('findOne: throws NotFound for someone else’s application', async () => {
    await expect(service.findOne(2, 1)).rejects.toThrow(NotFoundException);
  });

  it('update: cannot change someone else’s application', async () => {
    await expect(service.update(2, 1, { company: 'Hacked' })).rejects.toThrow(NotFoundException);
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('remove: cannot delete someone else’s application', async () => {
    await expect(service.remove(2, 1)).rejects.toThrow(NotFoundException);
    expect(repo.remove).not.toHaveBeenCalled();
  });

  it('create: takes the owner from the argument, not from the body', async () => {
    await service.create(1, { company: 'New', position: 'Dev' });

    expect(repo.create).toHaveBeenCalledWith(expect.objectContaining({ company: 'New', userId: 1 }));
  });
});