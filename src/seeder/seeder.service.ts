import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Map } from '../map/schemas/map.schema';
import { Model } from 'mongoose';

@Injectable()
export class SeederService {
  constructor(
    @InjectModel(Map.name) private readonly mapModel: Model<Map>,
  ) {}

  private readonly modelos = ['ETA', 'PCONJUNTO', 'GEFS', 'GFS', 'PMEDIA', 'EC'];
  private readonly grupos = ['RZ', 'ONS'];
  private readonly rodadas = ['00', '06', '12', '18'];
  private readonly priorities = ['psat', 'preliminar', 'pdp'];
  private readonly baseAgrupamentos = ['bacia', 'submercado', 'ree'];

  private getPriorityByModel(modelo: string, mapType: string): string {
    if (mapType === 'chuva') return null;
    
    switch (modelo) {
      case 'PMEDIA':
      case 'PCONJUNTO':
        return 'pdp';
      case 'ETA':
      case 'GEFS':
        return 'preliminar';
      case 'GFS':
      case 'EC':
        return 'psat';
      default:
        return this.priorities[Math.floor(Math.random() * this.priorities.length)];
    }
  }

  private normalizeDate(date: Date): Date {
    return new Date(Date.UTC(
      date.getFullYear(), 
      date.getMonth(), 
      date.getDate(), 
      0, 0, 0, 0
    ));
  }

  private generateDailyValues(start: Date, end: Date): Array<{valor: number, dataReferente: Date, valorAgrupamento: string}> {
    const values = [];
    const current = this.normalizeDate(new Date(start));
    const normalizedEnd = this.normalizeDate(end);
    
    while (current <= normalizedEnd) {
      values.push({
        valor: parseFloat((Math.random() * 1000).toFixed(2)),
        dataReferente: new Date(current),
        valorAgrupamento: "string"
      });
      current.setDate(current.getDate() + 1);
    }
    return values;
  }

  private createMapContent(dataRodada: Date, dataFinal: Date, mapType: string) {
    const normalizedDataRodada = this.normalizeDate(dataRodada);
    const normalizedDataFinal = this.normalizeDate(dataFinal);
    
    const agrupamentosToUse = mapType === 'chuva' 
      ? ['subbacia', ...this.baseAgrupamentos]
      : this.baseAgrupamentos;
    
    return agrupamentosToUse.map(agrupamento => ({
      valoresMapa: this.generateDailyValues(normalizedDataRodada, normalizedDataFinal),
      agrupamento
    }));
  }

  private getMeasuringUnit(mapType: string): string {
    switch (mapType) {
      case 'chuva':
        return 'mm';
      case 'vazao':
        return 'm³/s';
      case 'ENA':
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
    propagationBase: string = null
  ) {
    const normalizedDataRodada = this.normalizeDate(dataRodada);
    const normalizedDataFinal = this.normalizeDate(dataFinal);
    
    return {
      dataRodada: normalizedDataRodada,
      dataFinal: normalizedDataFinal,
      mapName: `${modelo}-remvies-ons-${normalizedDataRodada.toISOString().split('T')[0]}-${mapType}`,
      mapType,
      idType: Math.random().toString(36).substring(7),
      modelo,
      priority: this.getPriorityByModel(modelo, mapType),
      grupo: this.grupos[Math.floor(Math.random() * this.grupos.length)],
      rodada: this.rodadas[Math.floor(Math.random() * this.rodadas.length)],
      viez: false,
      membro: "50",
      color: `#${Math.floor(Math.random()*16777215).toString(16)}`,
      measuringUnit: this.getMeasuringUnit(mapType),
      propagationBase: propagationBase || (mapType === 'chuva' ? null : 'PREVS'),
      data: this.createMapContent(normalizedDataRodada, normalizedDataFinal, mapType)
    };
  }

  async seedDatabase() {
    try {
      const startDate = this.normalizeDate(new Date());
      const endDate = this.normalizeDate(new Date(startDate));
      endDate.setDate(endDate.getDate() + 15);
      
      const documents = [];

      for (const modelo of this.modelos) {
        documents.push(
          this.createMap(modelo, startDate, endDate, 'chuva')
        );
        
        documents.push(
          this.createMap(modelo, startDate, endDate, 'vazao', 'PREVS'),
          this.createMap(modelo, startDate, endDate, 'vazao', 'VNA')
        );
        
        documents.push(
          this.createMap(modelo, startDate, endDate, 'ENA', 'PREVS'),
          this.createMap(modelo, startDate, endDate, 'ENA', 'VNA')
        );
      }

      await this.mapModel.deleteMany({});
      await this.mapModel.insertMany(documents);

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