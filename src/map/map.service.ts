import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Map, MapDocument } from './schemas/map.schema';
import { CreateMapDto } from './dto/create-map.dto';
import { UpdateMapDto } from './dto/update-map.dto';
import { FilterMapDto } from './dto/filter-map.dto';
import { S3Service } from '../common/services/s3.service';
import { ColorMappingService } from './color-map.service';
import { ConfigService } from '@nestjs/config';

interface MapItem {
  mapName: string;
  mapId: string;
  createdAt: string;
  dataFinal: string;
  dataRodada: string;
  generationProcess: string;
  graphType: string;
  grupo: string;
  idType: string;
  mapType: string;
  measuringUnit: string;
  membro: string;
  modelo: string;
  priority: string;
  propagationBase: string;
  rodada: string;
  updatedAt: string;
  viez: string;
}

export interface AggregatedData {
  modelosDisponiveis: string[];
  rodadasDisponiveis: string[];
  gruposDisponiveis: string[];
  tiposViesDisponiveis: string[];
  membrosDisponiveis: string[];
  unidadesDisponiveis: string[];
  prioridadesDisponiveis: string[];
  tiposMapasDisponiveis: string[];
  geracoesDisponiveis: string[];
  agrupamentosDisponiveis: string[];
  basePropagacoesDisponiveis: string[];
  mapasDisponiveis: MapItem[];
}
@Injectable()
export class MapService {
  private readonly logger = new Logger(MapService.name);
  private readonly isLocalEnvironment: boolean;

  constructor(
    @InjectModel(Map.name, 'map') private readonly model: Model<MapDocument>,
    private s3Service: S3Service,
    private configService: ConfigService,
  ) {
    this.logger.log('Map Service initialized');
    this.isLocalEnvironment = this.configService.get('NODE_ENV') !== 'production';
    this.logger.log(
      `Environment: ${this.isLocalEnvironment ? 'Local' : 'Production'}`,
    );
    this.s3Service.setBucketName(
      this.configService.get('S3_MAPS_BUCKET_NAME')
    );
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
      // Local environment: get from MongoDB
      if (this.isLocalEnvironment) {
        const document = await this.model.findById(id).lean().exec();
        if (!document) return this.notFound();

        this.logger.log(`Successfully retrieved local map data for ID: ${id}`);
        return document;
      }

      // Production environment: get from S3
      const data = await this.s3Service.downloadJson(id);
      this.logger.log(`Successfully retrieved S3 map data for ID: ${id}`);
      // Make sure the data has an _id property for consistency
      if (!data._id) {
        data._id = id;
      }
      return data;
    } catch (error) {
      this.logger.error(`Failed to fetch map with ID: ${id}`, error.stack);
      throw error;
    }
  }

  private generateMapName(mapData: CreateMapDto): string {
    this.logger.debug('Generating map name from provided data');
    const formattedDate = mapData.dataRodada
      .toISOString()
      .split('T')[0]
      .replace(/-/g, '');

    const parts = [
      `${mapData.modelo.toUpperCase()}${mapData.rodada ? `${mapData.rodada}` : ''}`,
      mapData.grupo.toLowerCase(),
      mapData.priority?.toLowerCase() == 'definitivo'
        ? undefined
        : 'preliminar',
      mapData.mapType.toLowerCase(),
      mapData.propagationBase?.toLowerCase(),
      mapData.generationProcess?.toLowerCase(),
      mapData.viez ? undefined : 'remvies',
      mapData.membro == '0' ? undefined : `m${mapData.membro}`,
    ].filter(Boolean);

    return parts.join('-');
  }

  private prepareDataForStorage(fullData: CreateMapDto): CreateMapDto {
    const dataToSave = JSON.parse(JSON.stringify(fullData));

    if (this.isLocalEnvironment && dataToSave.data) {
      return dataToSave;
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    dataToSave.data = dataToSave.data.map(({ valoresMapa, ...rest }) => rest);

    return dataToSave;
  }

  private async storeInS3(id: string, data: any): Promise<void> {
    try {
      await this.s3Service.uploadJson(id, data);
      this.logger.log(`Successfully stored full data in S3 for ID: ${id}`);
    } catch (error) {
      this.logger.error('Failed to store data in S3', error.stack);
      throw new BadRequestException('Failed to store map data in S3');
    }
  }
  private processMapData(data: any[]): any[] {
    if (!data || !Array.isArray(data)) {
      return data;
    }

    return data.map((item) => {
      if (!item.valoresMapa || !Array.isArray(item.valoresMapa)) {
        return item;
      }

      const processedValoresMapa = item.valoresMapa.map((valor) => {
        let processedValorAgrupamento = valor.valorAgrupamento;

        // Se o agrupamento for "submercado", aplica a conversão específica
        if (item.agrupamento === 'submercado') {
          const submercadoMapping: { [key: string]: string } = {
            'norte': 'n',
            'nordeste': 'ne',
            'sul': 's',
            'sudeste': 'se'
          };

          const lowerValue = processedValorAgrupamento?.toLowerCase();
          processedValorAgrupamento = submercadoMapping[lowerValue] || processedValorAgrupamento;
        }

        // Para qualquer agrupamento, converte para uppercase
        processedValorAgrupamento = processedValorAgrupamento?.toUpperCase() || processedValorAgrupamento;

        return {
          ...valor,
          valorAgrupamento: processedValorAgrupamento,
        };
      });

      return {
        ...item,
        valoresMapa: processedValoresMapa,
      };
    });
  }
  async create(apiData: CreateMapDto): Promise<Map> {
    this.logger.debug('Creating new map entry');

    try {
      apiData.mapName = this.generateMapName(apiData);

      apiData.color = ColorMappingService.getColor(
        `${apiData.modelo}${apiData.rodada}${apiData.grupo}${apiData.viez}`,
      );
      apiData.data = this.processMapData(apiData.data);

      const dataToSave = this.prepareDataForStorage(apiData);

      // Save to MongoDB
      const createdMap = new this.model(dataToSave);
      await createdMap.save();
      this.logger.log(`Successfully created map with ID: ${createdMap._id}`);

      // In production, store full data in S3
      if (!this.isLocalEnvironment) {
        try {
          await this.storeInS3(createdMap._id.toString(), {
            ...apiData,
            _id: createdMap._id,
          });
        } catch (error) {
          // If S3 upload fails, delete the MongoDB entry and throw error
          await this.model.findByIdAndDelete(createdMap._id);
          this.logger.error(
            'Failed to store data in S3, rolling back MongoDB creation',
            error.stack,
          );
          throw error;
        }
      }

      return createdMap;
    } catch (error) {
      this.logger.error('Failed to create map entry', error.stack);
      this.logger.error(`Error details: ${JSON.stringify(apiData)}`);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Failed to create map entry');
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

    // In production environment, delete from S3 first
    if (!this.isLocalEnvironment) {
      try {
        await this.s3Service.deleteObject(id);
        this.logger.log(`Successfully deleted map data from S3 for ID: ${id}`);
      } catch (s3Error) {
        this.logger.error(
          `Failed to delete data from S3 for ID: ${id}`,
          s3Error.stack,
        );
        throw new BadRequestException('Failed to delete map data from S3');
      }
    }

    const deleted = await this.model.findByIdAndDelete(id).exec();
    return deleted;
  }

  private notFound(message?: string): never {
    throw new NotFoundException(message || 'Datapoint não encontrado.');
  }

  async getAllMapValuesByDates(datesList: string[], mapIds?: string[]) {
    this.logger.debug(
      `Getting map values. Dates: ${datesList.join(', ')}, MapIds: ${mapIds?.join(', ')}`,
    );

    try {
      let query;

      // Se mapIds estiver presente, significa que houve parametrização
      // e devemos buscar apenas os mapas específicos
      if (mapIds && mapIds.length > 0) {
        this.logger.debug('Using specific map IDs for query');
        query = {
          _id: {
            $in: mapIds.map((id) => new Types.ObjectId(id)),
          },
        };
      } else {
        // Caso contrário, busca todos os mapas das datas selecionadas
        this.logger.debug('Using dates for query');
        query = {
          dataRodada: {
            $in: datesList.map((date) => new Date(date)),
          },
        };
      }

      const maps = await this.model.find(query).exec();

      if (!maps || maps.length === 0) {
        this.logger.warn('No maps found for the specified criteria');
        return [];
      }

      // Se estamos no ambiente local, retornamos os dados completos do MongoDB
      if (this.isLocalEnvironment) {
        this.logger.debug('Local environment - returning MongoDB data');
        return maps;
      }

      // Para ambiente de produção, buscamos os dados completos do S3
      this.logger.debug('Production environment - fetching from S3');
      const completeData = await Promise.all(
        maps.map(async (map) => {
          try {
            const s3Data = await this.s3Service.downloadJson(
              map._id.toString(),
            );
            return {
              ...s3Data,
              _id: map._id,
              mapName: map.mapName, // Garantindo que o nome do mapa está presente
            };
          } catch (error) {
            this.logger.error(
              `Failed to fetch S3 data for map ${map._id}`,
              error.stack,
            );
            return null;
          }
        }),
      );

      // Filtra quaisquer falhas de busca no S3
      return completeData.filter((data) => data !== null);
    } catch (error) {
      this.logger.error('Error fetching map values:', error.stack);
      throw new BadRequestException('Failed to fetch map values');
    }
  }

  async findAllMetaDataByDataRodada(datesList: string[]) {
    this.logger.debug(`Finding models by dataRodada: ${datesList.join(', ')}`);
    const result = await this.model
      .find({
        dataRodada: { $in: datesList },
      })
      .select('-data.valoresMapa')
      .exec();

    return this.aggregateInformations(result);
  }

  private readonly SPECIAL_MODELS = {
    BASE: [
      'PCONJUNTO',
      'PCONJUNTO2',
      'PMEDIA',
      'GFS',
      'GEFS',
      'ECMWF',
      'ETA',
      'ACOMPH',
    ],
    VARIATIONS: ['ECMWF-AIFS', 'ECMWF-ENS', 'ECMWF-EST', 'GEFS-EST'],
  };

  private getBaseModelName(model: string): string {
    // First check if it's a special variation that should be kept as is
    if (
      this.SPECIAL_MODELS.VARIATIONS.some((variant) =>
        model.startsWith(variant),
      )
    ) {
      return this.SPECIAL_MODELS.VARIATIONS.find((variant) =>
        model.startsWith(variant),
      );
    }

    // Then check for PCONJUNTO2 specifically (before PCONJUNTO)
    if (model.includes('PCONJUNTO2')) {
      return 'PCONJUNTO2';
    }

    // Then check other base models
    for (const baseModel of this.SPECIAL_MODELS.BASE) {
      if (model.includes(baseModel)) {
        return baseModel;
      }
    }

    return model;
  }

  private normalizeGroup(group: string): string {
    return group.toUpperCase();
  }

  private aggregateInformations(maps: Map[]): AggregatedData {
    const modelosSet = new Set<string>();

    const uniqueValues = maps.reduce(
      (acc, map) => {
        const currentModel = map.modelo.toUpperCase();
        const baseModel = this.getBaseModelName(currentModel);
        modelosSet.add(baseModel);

        acc.mapasDisponiveis.push({
          mapName: map.mapName,
          mapId: map._id.toString(),
          createdAt: map.createdAt?.toISOString() || '',
          dataFinal: map.dataFinal?.toISOString() || '',
          dataRodada: map.dataRodada?.toISOString() || '',
          generationProcess: map.generationProcess || '',
          graphType: map.graphType || '',
          grupo: map.grupo || '',
          idType: map.idType || '',
          mapType: map.mapType || '',
          measuringUnit: map.measuringUnit || '',
          membro: map.membro || '',
          modelo: map.modelo || '',
          priority: map.priority || '',
          propagationBase: map.propagationBase || '',
          rodada: map.rodada || '',
          updatedAt: map.updatedAt?.toISOString() || '',
          viez: map.viez !== undefined ? map.viez.toString() : '',
        });

        if (map.rodada) {
          acc.rodadasDisponiveis.add(map.rodada);
        }
        if (map.grupo) {
          acc.gruposDisponiveis.add(this.normalizeGroup(map.grupo));
        }
        if (map.viez) {
          acc.tiposViesDisponiveis.add(
            map.viez
              ? 'Sem remoção de viés (Original)'
              : 'Com remoção de viés (Sem viés)',
          );
        }
        if (map.membro) {
          acc.membrosDisponiveis.add(map.membro);
        }
        if (map.measuringUnit) {
          acc.unidadesDisponiveis.add(map.measuringUnit);
        }
        if (map.priority) {
          acc.prioridadesDisponiveis.add(map.priority);
        }
        if (map.mapType) {
          acc.tiposMapasDisponiveis.add(map.mapType);
        }
        if (map.generationProcess) {
          acc.geracoesDisponiveis.add(map.generationProcess);
        }
        if (map.propagationBase) {
          acc.basePropagacoesDisponiveis.add(map.propagationBase);
        }
        if (map.propagationBase) {
          acc.basePropagacoesDisponiveis.add(map.propagationBase);
        }
        map.data?.forEach((item) => {
          acc.agrupamentosDisponiveis.add(item.agrupamento);
        });

        return acc;
      },
      {
        modelosDisponiveis: modelosSet,
        rodadasDisponiveis: new Set<string>(),
        gruposDisponiveis: new Set<string>(),
        tiposViesDisponiveis: new Set<string>(),
        membrosDisponiveis: new Set<string>(),
        unidadesDisponiveis: new Set<string>(),
        prioridadesDisponiveis: new Set<string>(),
        tiposMapasDisponiveis: new Set<string>(),
        geracoesDisponiveis: new Set<string>(),
        basePropagacoesDisponiveis: new Set<string>(),
        agrupamentosDisponiveis: new Set<string>(),
        mapasDisponiveis: [] as MapItem[],
      },
    );

    return {
      modelosDisponiveis: [...modelosSet],
      rodadasDisponiveis: [...uniqueValues.rodadasDisponiveis],
      gruposDisponiveis: [...uniqueValues.gruposDisponiveis],
      tiposViesDisponiveis: [...uniqueValues.tiposViesDisponiveis],
      membrosDisponiveis: [...uniqueValues.membrosDisponiveis],
      unidadesDisponiveis: [...uniqueValues.unidadesDisponiveis],
      prioridadesDisponiveis: [...uniqueValues.prioridadesDisponiveis],
      tiposMapasDisponiveis: [...uniqueValues.tiposMapasDisponiveis],
      geracoesDisponiveis: [...uniqueValues.geracoesDisponiveis],
      basePropagacoesDisponiveis: [...uniqueValues.basePropagacoesDisponiveis],
      agrupamentosDisponiveis: [...uniqueValues.agrupamentosDisponiveis],
      mapasDisponiveis: uniqueValues.mapasDisponiveis,
    };
  }

  async findOneByIdType(idType: string): Promise<Map> {
    this.logger.debug(`Finding map by idType: ${idType}`);
    const result = await this.model.findOne({ idType }).exec();
    if (!result) {
      return this.notFound();
    }
    return result;
  }

  async filterMaps(filterDto: FilterMapDto): Promise<string[]> {
    this.logger.debug('Filtering maps with criteria:', JSON.stringify(filterDto));

    try {
      const query: any = {};

      // Build query for basic fields
      if (filterDto.dataRodada) {
        query.dataRodada = filterDto.dataRodada;
      }
      if (filterDto.dataFinal) {
        query.dataFinal = filterDto.dataFinal;
      }
      if (filterDto.mapName) {
        query.mapName = { $regex: filterDto.mapName, $options: 'i' };
      }
      if (filterDto.mapType) {
        query.mapType = filterDto.mapType;
      }
      if (filterDto.idType) {
        query.idType = filterDto.idType;
      }
      if (filterDto.modelo) {
        query.modelo = filterDto.modelo;
      }
      if (filterDto.priority) {
        query.priority = filterDto.priority;
      }
      if (filterDto.grupo) {
        query.grupo = { $regex: filterDto.grupo, $options: 'i' };
      }
      if (filterDto.rodada) {
        query.rodada = filterDto.rodada;
      }
      if (filterDto.viez !== undefined) {
        query.viez = filterDto.viez;
      }
      if (filterDto.membro) {
        query.membro = filterDto.membro;
      }
      if (filterDto.color) {
        query.color = filterDto.color;
      }
      if (filterDto.measuringUnit) {
        query.measuringUnit = filterDto.measuringUnit;
      }
      if (filterDto.propagationBase) {
        query.propagationBase = filterDto.propagationBase;
      }
      if (filterDto.generationProcess) {
        query.generationProcess = { $regex: filterDto.generationProcess, $options: 'i' };
      }
      if (filterDto.graphType) {
        query.graphType = filterDto.graphType;
      }

      // Handle nested data filtering
      if (filterDto.data && filterDto.data.length > 0) {
        const dataFilter = filterDto.data[0]; // Use first data filter criteria
        if (dataFilter.agrupamento) {
          query['data.agrupamento'] = dataFilter.agrupamento;
        }
        if (dataFilter.valoresMapa && dataFilter.valoresMapa.length > 0) {
          const valorFilter = dataFilter.valoresMapa[0];
          if (valorFilter.valorAgrupamento) {
            query['data.valoresMapa.valorAgrupamento'] = valorFilter.valorAgrupamento;
          }
          if (valorFilter.dataReferente) {
            query['data.valoresMapa.dataReferente'] = valorFilter.dataReferente;
          }
          if (valorFilter.valor !== undefined) {
            query['data.valoresMapa.valor'] = valorFilter.valor;
          }
        }
      }

      // Handle related maps filtering
      if (filterDto.relatedMaps && filterDto.relatedMaps.length > 0) {
        const relatedMapFilter = filterDto.relatedMaps[0];
        if (relatedMapFilter.type) {
          query['relatedMaps.type'] = relatedMapFilter.type;
        }
        if (relatedMapFilter.mapId) {
          query['relatedMaps.mapId'] = new Types.ObjectId(relatedMapFilter.mapId);
        }
      }

      this.logger.debug('Built MongoDB query:', JSON.stringify(query));

      // Only select the _id field to minimize data transfer
      const maps = await this.model.find(query).select('_id').exec();

      if (!maps || maps.length === 0) {
        this.logger.warn('No maps found for the specified filter criteria');
        return [];
      }

      // Extract and return only the IDs as strings
      const mapIds = maps.map(map => map._id.toString());
      
      this.logger.log(`Successfully filtered and returned ${mapIds.length} map IDs`);
      
      return mapIds;
    } catch (error) {
      this.logger.error('Error filtering maps:', error.stack);
      throw new BadRequestException('Failed to filter maps');
    }
  }
}
