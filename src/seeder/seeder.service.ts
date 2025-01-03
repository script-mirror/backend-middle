import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Map } from '../map/schemas/map.schema';
import mongoose, { Model } from 'mongoose';

@Injectable()
export class SeederService {
  constructor(
    @InjectModel(Map.name) private readonly MapModel: Model<Map>,
  ) {}

  private modelos = ['ETA', 'EC', 'PCONJUNTO', 'GEFS', 'GFS', 'PMEDIA'];
  private submercados = ['N', 'NE', 'S', 'SE'];
  private bacias = ['Bacia1', 'Bacia2', 'Bacia3']; // Adicione todas as bacias do Brasil
  private rees = ['REE1', 'REE2', 'REE3']; // Adicione todos os reservatórios equivalentes

  private generateRandomValue = () => Math.random() * 100;
  private generateRandomDate = (start: Date, days: number) => new Date(start.getTime() + days * 24 * 60 * 60 * 1000);

  private createValores(startDate: Date, endDate: Date) {
    const valores = [];
    let currentDate = startDate;
    while (currentDate <= endDate) {
      valores.push({
        dataReferente: currentDate,
        valor: this.generateRandomValue(),
      });
      currentDate = this.generateRandomDate(currentDate, 1);
    }
    return valores;
  }

  private createDataItems(tipo: string, valores: string[], startDate: Date, endDate: Date) {
    return valores.map(valor => ({
      valores: this.createValores(startDate, endDate),
      agrupamento: {
        tipo,
        valor,
      },
    }));
  }

  private createMap(membro: string, modelo: string, startDate: Date, endDate: Date) {
    return new this.MapModel({
      _id: new mongoose.Types.ObjectId().toString(),
      dataRodada: new Date(),
      dataInicial: startDate,
      dataFinal: endDate,
      membro,
      modelo,
      data: [
        ...this.createDataItems('submercado', this.submercados, startDate, endDate),
        ...this.createDataItems('bacia', this.bacias, startDate, endDate),
        ...this.createDataItems('ree', this.rees, startDate, endDate),
      ],
    });
  }

  async inserirDadosAleatorios() {
    const maps = [];
    const startDate = new Date('2024-12-01');
    const endDate = new Date('2024-12-31');

    this.modelos.forEach(modelo => {
      for (let i = 0; i < 100; i++) {
        const membro = i.toString().padStart(2, '0');
        maps.push(this.createMap(membro, modelo, startDate, endDate));
      }
    });

    // Inserir os mapas no banco de dados
    await this.MapModel.insertMany(maps);
    console.log('Database seeded successfully');
  }
}