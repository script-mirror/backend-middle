import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Map } from '../map/schemas/map.schema';
import mongoose, { Model } from 'mongoose';

@Injectable()
export class SeederService {
  constructor(
    @InjectModel(Map.name) private readonly MapModel: Model<Map>,
  ) {}

  private modelos = ['ETA', 'PCONJUNTO', 'GEFS', 'GFS', 'PMEDIA', 'EC'];
  private grupos = ['RZ', 'ONS'];
  private rodadas = ['00', '06', '12', '18'];
  private rees = ['ree1', 'ree2', 'ree3', 'ree4'];

  private createMap(modelo: string, dataRodada: Date, membro: string | null): any {
    const dataFinal = this.getHorizonteModelos(modelo, dataRodada);
    const grupo = this.getRandomElement(this.grupos);
    const viez = Math.random() < 0.5; 

    return {
      dataRodada,
      dataFinal,
      ...(membro && { membro }),
      mapName: `${grupo}_${modelo}_${membro || 'default'}_${viez ? 'comvies' : 'semvies'}`,
      modelo,
      grupo,
      rodada: this.getRandomElement(this.rodadas),
      viez: viez,
      data: this.createDataItems(dataRodada, dataFinal),
    };
  }

  private createDataItems(dataRodada: Date, dataFinal: Date): any[] {
    const tipos = ['submercado', 'bacia', 'ree'];
    const valoresAgrupamento = {
      submercado: ['N', 'NE', 'S', 'SE'],
      bacia: ['Alto Parana', 'Alto Tiete', 'Bacia3', 'Bacia4'],
      ree: ['ree1', 'ree2', 'ree3', 'ree4']
    };
  
    const dataItems = [];
  
    tipos.forEach(tipo => {
      valoresAgrupamento[tipo].forEach(valorAgrupamento => {
        dataItems.push({
          valoresMapa: this.createValoresMapa(dataRodada, dataFinal),
          measuringUnit: `MWh`,
          agrupamento: {
            valorAgrupamento: valorAgrupamento,
            tipo: tipo,
          },
        });
      });
    });
  
    return dataItems;
  }

  private createValoresMapa(dataRodada: Date, dataFinal: Date): any[] {
    const valoresMapa = [];
    let currentDate = new Date(dataRodada);

    while (currentDate <= dataFinal) {
        valoresMapa.push({
            valor: (Math.random() * 100).toFixed(2), // Gera um valor aleatório em double
            dataReferente: new Date(currentDate),
        });
        currentDate.setDate(currentDate.getDate() + 1);
    }

    return valoresMapa;
}

  private getHorizonteModelos(modelo: string, dataRodada: Date): Date {
    const horizonMap: Record<string, number> = {
      ETA: 90,
      PCONJUNTO: 75,
      GEFS: 60,
      GFS: 45,
      PMEDIA: 30,
      EC: 15,
    };
    const horizonDays = horizonMap[modelo] || 30; 
    return new Date(dataRodada.getTime() + horizonDays * 24 * 60 * 60 * 1000);
  }

  private getRandomElement<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }

  async inserirDadosAleatorios() {
    const maps = [];
    const dataRodada = new Date('2024-12-01');

    this.modelos.forEach(modelo => {
      for (let i = 0; i <= 100; i++) {
        const membro = modelo !== 'ETA' ? `${i}` : null;
        maps.push(this.createMap(modelo, dataRodada, membro));
      }
    });

    try {
      await this.MapModel.insertMany(maps);
      console.log('Dados inseridos com sucesso!');
    } catch (error) {
      console.error('Erro em inserir os dados:', error);
    }
  }
}