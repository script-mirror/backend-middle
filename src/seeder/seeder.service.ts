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
  private readonly agrupamentos = [
    { tipo: 'submercado', valores: ['N', 'NE', 'S', 'SE'] },
    { tipo: 'bacia', valores: ['Alto Parana', 'Alto Tiete', 'Bacia3', 'Bacia4'] },
    { tipo: 'ree', valores: ['ree1', 'ree2', 'ree3', 'ree4'] }
  ];

  private generateTimeSeries(start: Date, end: Date): any[] {
    const series = [];
    const current = new Date(start);
    while (current <= end) {
      series.push({
        valor: parseFloat((Math.random() * 100).toFixed(2)),
        dataReferente: new Date(current)
      });
      current.setDate(current.getDate() + 1);
    }
    return series;
  }

  private createDataContent(dataRodada: Date, dataFinal: Date, tipo: string) {
    return this.agrupamentos.map(({ tipo: tipoAgrupamento, valores }) =>
      valores.map(valor => ({
        valoresMapa: this.generateTimeSeries(dataRodada, dataFinal),
        agrupamento: {
          valorAgrupamento: valor,
          tipo: tipoAgrupamento
        }
      }))
    ).flat();
  }

  private createChuvaMap(modelo: string, dataRodada: Date, dataFinal: Date) {
    return {
      dataRodada,
      dataFinal,
      mapName: `${modelo}-remvies-ons-${dataRodada.toISOString().split('T')[0]}-chuva`,
      mapType: 'chuva',
      modelo,
      grupo: this.grupos[Math.floor(Math.random() * this.grupos.length)],
      rodada: this.rodadas[Math.floor(Math.random() * this.rodadas.length)],
      viez: false,
      membro: "50",
      color: `#${Math.floor(Math.random()*16777215).toString(16)}`,
      data: [{
        measuringUnit: 'mm',
        dataContent: this.createDataContent(dataRodada, dataFinal, 'chuva')
      }]
    };
  }

  private createVazaoMap(modelo: string, dataRodada: Date, dataFinal: Date) {
    return {
      ...this.createChuvaMap(modelo, dataRodada, dataFinal),
      mapName: `${modelo}-remvies-ons-${dataRodada.toISOString().split('T')[0]}-vazao`,
      mapType: 'vazao',
      data: [{
        measuringUnit: 'm³/s',
        dataContent: this.createDataContent(dataRodada, dataFinal, 'vazao')
      }]
    };
  }

  private createENAMap(modelo: string, dataRodada: Date, dataFinal: Date) {
    return {
      ...this.createChuvaMap(modelo, dataRodada, dataFinal),
      mapName: `${modelo}-remvies-ons-${dataRodada.toISOString().split('T')[0]}-ENA`,
      mapType: 'ENA',
      data: [
        {
          measuringUnit: 'MW',
          dataContent: this.createDataContent(dataRodada, dataFinal, 'ENA')
        },
        {
          measuringUnit: 'MWmed',
          dataContent: this.createDataContent(dataRodada, dataFinal, 'ENA')
        },
        {
          measuringUnit: 'MLT',
          dataContent: this.createDataContent(dataRodada, dataFinal, 'ENA')
        }
      ]
    };
  }

  async seedDatabase() {
    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 15);
    const documents = [];

    for (const modelo of this.modelos) {
      documents.push(
        this.createChuvaMap(modelo, startDate, endDate),
        this.createVazaoMap(modelo, startDate, endDate),
        this.createENAMap(modelo, startDate, endDate)
      );
    }

    await this.mapModel.deleteMany({});
    await this.mapModel.insertMany(documents);

    return { message: `${documents.length} mapas inseridos com sucesso.` };
  }
}