import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Map } from './schemas/map.schema';
import { CreateMapDto } from './dto/create-map.dto';
import { UpdateMapDto } from './dto/update-map.dto';

@Injectable()
export class MapService {
  constructor(
    @InjectModel('Map') private readonly model: Model<Map>,
  ) {}

  findAll(): Promise<Map[]> {
    return this.model.find().exec();
  }

  async findOne(id: string): Promise<Map> {
    if (!Types.ObjectId.isValid(id)) {
      return this.notFound();
    }
    const document = await this.model.findById(id).exec();
    if (!document) {
      return this.notFound();
    }
    return document;
  }

  async create(data: CreateMapDto): Promise<Map> {
    data.data.forEach(item => {
      if (!item.agrupamento || !item.agrupamento.valorAgrupamento) {
        throw new BadRequestException('valorAgrupamento is required.');
      }
    });
    const createdDocument = new this.model(data);
    return await createdDocument.save();
  }

  async update(id: string, data: UpdateMapDto): Promise<Map> {
    data.data.forEach(item => {
      if (!item.agrupamento || !item.agrupamento.valorAgrupamento) {
        throw new BadRequestException('valorAgrupamento is required.');
      }
    });
    const updatedDocument = await this.model.findByIdAndUpdate(id, data, { new: true }).exec();
    if (!updatedDocument) {
      return this.notFound();
    }
    return updatedDocument;
  }

  async remove(id: string): Promise<Map> {
    const document = await this.model.findById(id).exec();
    if (!document) {
      return this.notFound();
    }

    const deleted = await this.model.findByIdAndDelete(id).exec();
    return deleted;
  }

  private notFound(mensage?: string): never {
    throw new NotFoundException(mensage || 'Datapoint não encontrado.');
  }

  async findModelsByDataRodada(datesList: string[]) {
    const datasFormatadas = datesList.map(date => new Date(date));

    const result = await this.model.find({
      dataRodada: { $in: datasFormatadas }
    })
    .select('-data.valoresMapa')
    .exec();
    console.log(result);

    return this.aggregateModelsAndDataRodada(result);
  }

  aggregateModelsAndDataRodada(result: Map[]) {
    const models = result.reduce((acc, curr) => {
        const key = `${curr.modelo}_${curr.dataRodada.toISOString()}`;
        if (!acc[key]) {
            acc[key] = {
                modelo: curr.modelo,
                dataRodada: curr.dataRodada,
                mapasDisponiveis: []
            };
        }
        acc[key].mapasDisponiveis.push(curr);
        return acc;
    }, {});

    console.log('models: ', models);
    

    const modelsArray = Object.values(models);

    console.log('modelsArray: ', modelsArray);

    return modelsArray;
  }
}

