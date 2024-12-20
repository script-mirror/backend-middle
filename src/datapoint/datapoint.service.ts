import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Datapoint } from './entities/datapoint.entity';
import { CreateDatapointDto } from './dto/create-datapoint.dto';
import { UpdateDatapointDto } from './dto/update-datapoint.dto';
import { r } from '@faker-js/faker/dist/airline-BnpeTvY9';

@Injectable()
export class DatapointService {
  constructor(
    @InjectModel('Datapoint') private readonly model: Model<Datapoint>,
  ) {}

  findAll(): Promise<Datapoint[]> {
    return this.model.find();
  }

  async findOne(id: string) {
    return (await this.model.findById({ id })) || this.notFound();
  }

  create(dto: CreateDatapointDto): Promise<Datapoint> {
    const newDataPoint = new this.model(dto);
    return newDataPoint.save();
  }

  async update(id: string, dto: UpdateDatapointDto) {
    const result = await this.model.findByIdAndUpdate(id, dto, { new: true });
    if (!result) {
      return this.notFound();
    }
    return result;
  }

  async remove(id: string) {
    const deleted = await this.model.findByIdAndDelete(id);
    if (!deleted) {
      return this.notFound();
    }
    return deleted;
  }

  private async notFound() {
    throw new NotFoundException('Datapoint not found with provided id');
  }

  

  // async findByModel(modelos: Array<string>) {
  //   return this.repository.find({ where: { modelo: modelos } });
  // }
}
