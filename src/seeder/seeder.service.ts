import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Map } from '../map/schemas/map.schema';
import mongoose, { Model } from 'mongoose';

@Injectable()
export class SeederService {
  constructor(
    @InjectModel(Map.name) private readonly Map: Model<Map>,
  ) {}

  private modelos = ['ETA', 'PCONJUNTO', 'GEFS', 'GFS', 'PMEDIA', 'EC'];
  private grupos = ['RZ', 'ONS'];
  private rodadas = ['00', '06', '12', '18'];
  private rees = ['ree1', 'ree2', 'ree3', 'ree4'];

  private createMap(modelo: string, dataRodada: Date, membro: string | null, grupo?: string, viez?: string): any {
    const dataFinal = this.getHorizonteModelos(modelo, dataRodada);
    grupo = grupo || this.getRandomElement(this.grupos);
    const viezFlag = viez ? viez === 'comvies' : Math.random() < 0.5;
    const rodada = this.getRandomElement(this.rodadas);

    return {
      dataRodada: dataRodada.toISOString(),
      dataFinal: dataFinal.toISOString(),
      ...(membro && { membro }),
      mapName: `${grupo}_${modelo}_${membro || 'default'}_${viezFlag ? 'comvies' : 'semvies'}_${rodada || ''}`,
      modelo,
      grupo,
      rodada,
      viez: viezFlag,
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
            dataReferente: new Date(currentDate).toISOString(),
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
    const startDate = new Date('2024-12-01');
    const endDate = new Date('2024-12-05');

    for (startDate; startDate <= endDate; startDate.setDate(startDate.getDate() + 1)) {
      this.modelos.forEach(modelo => {
        if (modelo === 'ETA') {
          ['comvies', 'semvies'].forEach(viez => {
            ['RZ', 'ONS'].forEach(grupo => {
              maps.push(this.createMap(modelo, new Date(startDate), null, grupo, viez));
            });
          });
        } else {
          for (let i = 0; i <= 2; i++) {
            const membro = `${i}`;
            maps.push(this.createMap(modelo, new Date(startDate), membro));
          }
        }
      });
    }

    try {
      const resultado = await this.Map.insertMany(maps);
      console.log(`${resultado.length} documentos inseridos com sucesso!`);
      return {
        success: true,
        message: `${resultado.length} documentos inseridos com sucesso!`,
        quantidade: resultado.length
      };
    } catch (error) {
      console.error('Erro ao inserir os dados:', error);
      throw new Error(`Erro ao inserir dados: ${error.message}`);
    }
  }
}