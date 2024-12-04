import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Datapoint } from './entities/datapoint.entity';
import { CreateDatapointDto } from './dto/create-datapoint.dto';
import { UpdateDatapointDto } from './dto/update-datapoint.dto';

@Injectable()
export class DatapointService {
  constructor(
    @InjectRepository(Datapoint)
    private readonly repository: Repository<Datapoint>,
  ) {}

  findAll(): Promise<Datapoint[]> {
    return this.repository.find();
  }

  async findOne(id: string) {
    return (await this.repository.findOneBy({ id })) || this.notFound();
  }

  create(dto: CreateDatapointDto): Promise<Datapoint> {
    return this.repository.save(dto);
  }

  async update(id: string, dto: UpdateDatapointDto) {
    const result = await this.repository.update(id, dto);
    if (result.affected > 0) {
      return this.findOne(id);
    }
    return this.notFound();
  }

  async remove(id: string) {
    const deleted = await this.findOne(id);
    await this.repository.delete(id);
    return deleted;
  }

  private async notFound() {
    throw new NotFoundException('Datapoint not found with provided id');
  }
}
