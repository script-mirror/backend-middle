import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Map, MapDocument} from './schemas/map.schema';
import { CreateMapDto } from './dto/create-map.dto';
import { UpdateMapDto } from './dto/update-map.dto';
import { S3Service } from '../common/services/s3.service';
import { ColorMappingService } from './color-map.service';

@Injectable()
export class MapService {
  private readonly logger = new Logger(MapService.name);

  constructor(
    @InjectModel(Map.name) private readonly model: Model<MapDocument>,
    private s3Service: S3Service,
  ) {
    this.logger.log('Map Service initialized');
  }

  async findAll(): Promise<Map[]> {
    this.logger.debug('Fetching all maps');
    return this.model.find().exec();
  }

  async findOne(id: string): Promise<any> {
    this.logger.debug(`Fetching map with ID: ${id}`);
    if (!Types.ObjectId.isValid(id)) {
      this.logger.warn(`Invalid ObjectId format: ${id}`);
      return this.notFound();
    }

    try {
      const data = await this.s3Service.downloadJson(id);
      this.logger.log(`Successfully retrieved map data for ID: ${id}`);
      return data;
    } catch (error) {
      this.logger.error(`Failed to fetch map with ID: ${id}`, error.stack);
      throw error;
    }
  }

  async create(apiData: CreateMapDto): Promise<Map> {
    this.logger.debug('Creating new map entry');
    
    if (!apiData.color) {
      apiData.color = ColorMappingService.getColor(apiData.modelo);
    }
    // Generate name based on template
    if (!apiData.mapName) {
      const date = new Date(apiData.dataRodada);
      const formattedDate = date.toLocaleDateString('en-US', {
        year: '2-digit',
        month: '2-digit',
        day: '2-digit',
      }).split('/').join('').slice(4) + date.toLocaleDateString('en-US', {
        year: '2-digit',
        month: '2-digit',
        day: '2-digit',
      }).split('/').slice(0, 2).join('');
      apiData.mapName = `${apiData.modelo}${apiData.viez ? '-' : '-remvies-' }${apiData.grupo}-${formattedDate}-${apiData.mapType}-${apiData.propagationBase}${apiData.priority ? '-'+ apiData.priority : ''}`;
    }

    // Create a deep copy of the DTO
    const fullData = JSON.parse(JSON.stringify(apiData));

    // Create database version by removing valoresMapa from each dataItem
    const dbData = JSON.parse(JSON.stringify(fullData));
    if (dbData.data) {
      this.logger.debug('Processing data array, removing valoresMapa');
      dbData.data = dbData.data.map((item) => {
        const { valoresMapa, ...rest } = item;
        return rest;
      });
    }

    try {
      // Save stripped version to MongoDB
      const createdMap = new this.model(dbData);
      await createdMap.save();
      this.logger.log(`Successfully created map with ID: ${createdMap._id}`);

      // Store full data in S3
      await this.s3Service.uploadJson(createdMap._id.toString(), fullData);
      this.logger.log(
        `Successfully stored full data in S3 for ID: ${createdMap._id}`,
      );

      return createdMap;
    } catch (error) {
      this.logger.error('Failed to create map entry', error.stack);
      throw error;
    }
  }

  async update(id: string, data: UpdateMapDto): Promise<Map> {
    this.logger.debug(`Updating map with ID: ${id}`);
    
    const updatedDocument = await this.model
      .findByIdAndUpdate(id, data, { new: true })
      .exec();
    if (!updatedDocument) {
      return this.notFound();
    }
    return updatedDocument;
  }

  async remove(id: string): Promise<Map> {
    this.logger.debug(`Removing map with ID: ${id}`);
    const document = await this.model.findById(id).exec();
    if (!document) {
      return this.notFound();
    }

    const deleted = await this.model.findByIdAndDelete(id).exec();
    return deleted;
  }

  private notFound(message?: string): never {
    throw new NotFoundException(message || 'Datapoint não encontrado.');
  }

  async findModelsByDataRodada(datesList: string[]) {
    this.logger.debug(`Finding models by dataRodada: ${datesList.join(', ')}`);
    const result = await this.model
      .find({
        dataRodada: { $in: datesList },
      })
      .select('-data.valoresMapa')
      .exec();

    return this.aggregateModelsAndDataRodada(result);
  }

  private aggregateModelsAndDataRodada(result: Map[]) {
    this.logger.debug('Aggregating models and dataRodada');
    const models = result.reduce((acc, curr) => {
      const key = `${curr.modelo}_${curr.dataRodada}`;
      if (!acc[key]) {
        acc[key] = {
          modelo: curr.modelo,
          dataRodada: curr.dataRodada,
          mapasDisponiveis: [],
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
  
  async findOneByIdType(idType: string): Promise<Map> {
    this.logger.debug(`Finding map by idType: ${idType}`);
    const result = await this.model.findOne({ idType }).exec();
    if (!result) {
      return this.notFound();
    }
    return result;
  }

  }
