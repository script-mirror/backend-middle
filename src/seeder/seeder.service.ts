import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Map } from '../map/schemas/map.schema';
import { MapService } from '../map/map.service';

@Injectable()
export class SeederService {
  private readonly grupos = ['RZ', 'ONS'];
  private readonly rodadas = {
    'ECMWF': ['00', '12'],
    'GFS': ['00', '06', '12', '18'],
    'GEFS': ['00', '06', '12', '18'],
    'ETA': ['00', '12'],
    'PCONJUNTO': ['00']
  };
  
  private readonly MODEL_HORIZONS = {
    'ECMWF': 15,
    'GFS': 10,
    'GEFS': 16,
    'ETA': 11,
    'PCONJUNTO': 14
  } as const;

  private readonly MODEL_MEMBERS = {
    'ECMWF': ['50'],
    'GFS': ['50'],
    'GEFS': Array.from({length: 51}, (_, i) => String(i + 1).padStart(2, '0')),
    'ETA': ['50'],
    'PCONJUNTO': ['50']
  };

  private readonly AGRUPAMENTOS = {
    subbacia: ['subbacia1', 'subbacia2', 'subbacia3', 'subbacia4', 'subbacia5'],
    bacia: ['bacia1', 'bacia2', 'bacia3', 'bacia4'],
    submercado: ['SE', 'S', 'NE', 'N'],
    ree: ['ree1', 'ree2', 'ree3', 'ree4', 'ree5']
  };

  private readonly PRIORITIES = ['psat', 'preliminar', 'pdp'] as const;

  constructor(
    @InjectModel('Map') private readonly mapModel: Model<Map>,
    private readonly mapService: MapService
  ) {}

  private normalizeDate(date: Date): Date {
    return new Date(Date.UTC(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    ));
  }

  private generateValoresForPeriod(
    startDate: Date,
    endDate: Date,
    agrupamentos: string[]
  ): Array<{ valor: number; dataReferente: Date; valorAgrupamento: string }> {
    const values = [];
    const currentDate = new Date(startDate);
    
    while (currentDate <= endDate) {
      for (const agrupamento of agrupamentos) {
        values.push({
          valor: Number((Math.random() * 1000).toFixed(2)),
          dataReferente: new Date(currentDate),
          valorAgrupamento: agrupamento
        });
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return values;
  }

  private getMeasuringUnit(mapType: string): string {
    switch (mapType.toLowerCase()) {
      case 'chuva':
        return 'mm';
      case 'vazao':
        return 'm³/s';
      case 'ena':
        return ['MW', 'MWmed', 'MLT'][Math.floor(Math.random() * 3)];
      default:
        return '';
    }
  }

  private createMap(
    modelo: string, 
    dataRodada: Date, 
    dataFinal: Date, 
    mapType: string, 
    propagationBase: string = null,
    priority: string = null
  ): Map[] {
    const normalizedDataRodada = this.normalizeDate(dataRodada);
    const normalizedDataFinal = this.normalizeDate(dataFinal);
    const maps: Map[] = [];

    const members = this.MODEL_MEMBERS[modelo];
    const rodada = this.rodadas[modelo][Math.floor(Math.random() * this.rodadas[modelo].length)];

    for (const membro of members) {
      maps.push(new this.mapModel({
        dataRodada: normalizedDataRodada,
        dataFinal: normalizedDataFinal,
        mapType,
        idType: Math.random().toString(36).substring(7),
        modelo,
        priority: mapType.toLowerCase() === 'chuva' ? priority : null,
        grupo: this.grupos[Math.floor(Math.random() * this.grupos.length)],
        rodada,
        viez: false,
        membro,
        color: '#' + Math.floor(Math.random()*16777215).toString(16),
        measuringUnit: this.getMeasuringUnit(mapType),
        propagationBase,
        generationProcess: "SMAP",
        data: [
          {
            valoresMapa: this.generateValoresForPeriod(
            normalizedDataRodada,
            normalizedDataFinal,
            this.AGRUPAMENTOS.subbacia
            ),
            agrupamento: "subbacia"
          },
          {
            valoresMapa: this.generateValoresForPeriod(
            normalizedDataRodada,
            normalizedDataFinal,
            this.AGRUPAMENTOS.bacia
            ),
            agrupamento: "bacia"
          },
          {
            valoresMapa: this.generateValoresForPeriod(
            normalizedDataRodada,
            normalizedDataFinal,
            this.AGRUPAMENTOS.submercado
            ),
            agrupamento: "submercado"
          },
          {
            valoresMapa: this.generateValoresForPeriod(
            normalizedDataRodada,
            normalizedDataFinal,
            this.AGRUPAMENTOS.ree
            ),
            agrupamento: "ree"
          }
        ]
      }));
    }

    return maps;
  }

  async seed(): Promise<{ success: boolean; message: string }> {
    try {
      const modelos = Object.keys(this.MODEL_HORIZONS);
      const documents = [];
      
      for (const modelo of modelos) {
        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + this.MODEL_HORIZONS[modelo]);

        for (const priority of this.PRIORITIES) {
          const mapConfigs = [
            { type: 'chuva', base: null },
            { type: 'vazao', base: 'PREVS' },
            { type: 'vazao', base: 'VNA' },
            { type: 'ena', base: 'PREVS' },
            { type: 'ena', base: 'VNA' }
          ];

          for (const config of mapConfigs) {
            const maps = this.createMap(modelo, startDate, endDate, config.type, config.base, priority);
            for (const map of maps) {
              await this.mapService.create(map);
              documents.push(map);
            }
          }
        }
      }

      return {
        success: true,
        message: `${documents.length} mapas inseridos com sucesso.`
      };
    } catch (error) {
      return {
        success: false,
        message: `Erro ao inserir mapas: ${error.message}`
      };
    }
  }
}