import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Application } from './entities/application.entity.js';
import { CreateApplicationDto } from './dto/create-application.dto.js';
import { UpdateApplicationDto } from './dto/update-application.dto.js';

@Injectable()
export class ApplicationsService {
  constructor(
    @InjectRepository(Application) private readonly repo: Repository<Application>,
  ) { }

  create(userId: number, dto: CreateApplicationDto) {
    return this.repo.save(this.repo.create({ ...dto, userId }));
  }

  findAll(userId: number) {
    return this.repo.find({ where: { userId }, order: { createdAt: 'DESC' } });
  }

  async findOne(userId: number, id: number) {
    const item = await this.repo.findOneBy({ id, userId });
    if (!item) throw new NotFoundException(`Application ${id} not found`);
    return item;
  }

  async update(userId: number, id: number, dto: UpdateApplicationDto) {
    const item = await this.findOne(userId, id);
    return this.repo.save(Object.assign(item, dto));
  }

  async remove(userId: number, id: number) {
    const item = await this.findOne(userId, id);
    await this.repo.remove(item);
  }
}