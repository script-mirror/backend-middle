import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Map, DataContent, ValorBase } from '../map/schemas/map.schema';
import { MapService } from '../map/map.service';

import { ModeloEnum } from '../map/enums/map-modelo-enum';

@Injectable()
export class SeederService {
  private readonly MODELOS = [
    ModeloEnum.ECMWF,
    ModeloEnum.GEFS,
    ModeloEnum.ETA,
    ModeloEnum.PCONJUNTO,
    ModeloEnum.ACOMPH,
  ];
  private readonly GRUPOS = ['RZ', 'ONS'];
  private readonly RODADAS = ['00', '06', '12', '18'];
  private readonly PRIORITIES = ['psat', 'preliminar', 'pdp'];
  private readonly MAP_TYPES = ['chuva', 'vazao', 'ena'] as const;
  private readonly PROPAGATION_BASES = ['VNA', 'PREVS'];
  private readonly GENERATION_PROCESSES = ['SMAP', 'PREVIVAZ'];
  private readonly GRAPH_TYPES: Record<string, string> = {
    chuva: 'bar',
    vazao: 'line',
    ena: 'line',
  };

  private readonly MODEL_HORIZONS: Record<string, number> = {
    ECMWF: 8,
    GEFS: 10,
    ETA: 10,
    PCONJUNTO: 6,
    ACOMPH: 12,
  };

  private readonly AGRUPAMENTOS = {
    subbacia: ['PSATCAN', 'PSATPAR', 'PSATIGS', 'PSATURU', 'PSATSFO'],
    bacia: ['GRANDE', 'PARANAIBA', 'TIETE', 'PARANA', 'PARAGUAI'],
    submercado: ['SE', 'S', 'NE', 'N'],
    ree: ['REE1', 'REE2', 'REE3', 'REE4', 'REE5'],
  };

  private readonly MODEL_COLORS: Record<string, string> = {
    ECMWF: '#FF5733',
    GEFS: '#33FF57',
    ETA: '#33FFF5',
    PCONJUNTO: '#FF33F5',
    ACOMPH: '#F5FF33',
  };

  private readonly MEASURING_UNITS: Record<string, string> = {
    chuva: 'mm',
    vazao: 'm³/s',
    ena: 'MWmed',
  };

  constructor(
    @InjectModel(Map.name, 'map') private readonly mapModel: Model<Map>,
    private readonly mapService: MapService,
  ) {}

  private generateMapName(data: {
    modelo: string;
    viez: boolean;
    grupo: string;
    dataRodada: Date;
    mapType: string;
    propagationBase?: string;
    priority?: string;
    rodada?: string;
    membro: string;
    generationProcess?: string;
  }): string {
    const formattedDate = data.dataRodada
      .toISOString()
      .split('T')[0]
      .replace(/-/g, '');

    // Build name parts in a logical order
    const parts = [
      data.modelo.toUpperCase(), // modelo
      data.viez ? 'comvies' : 'semvies', // viés indicator
      data.grupo.toLowerCase(), // grupo
      `r${data.rodada}`, // rodada
      `m${data.membro}`, // membro
      formattedDate, // data
      data.mapType.toLowerCase(), // tipo do mapa
      data.priority?.toLowerCase(), // prioridade
      data.propagationBase?.toLowerCase(), // base de propagação
      data.generationProcess?.toLowerCase(), // processo
    ].filter(Boolean); // remove undefined/null values

    return parts.join('-');
  }

  private generateRandomMembers(count: number): string[] {
    const members = new Set<string>();
    while (members.size < count) {
      members.add(
        Math.floor(Math.random() * 101)
          .toString()
          .padStart(2, '0'),
      );
    }
    return Array.from(members);
  }

  private generateValoresForPeriod(
    startDate: Date,
    endDate: Date,
    valorAgrupamento: string,
    mapType: string,
  ): ValorBase[] {
    const values: ValorBase[] = [];
    let currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      let maxValue = 1000;
      if (mapType === 'chuva') maxValue = 100;
      if (mapType === 'ena') maxValue = 50000;
      if (mapType === 'vazao') maxValue = 10000;

      values.push({
        valor: Number((Math.random() * maxValue).toFixed(2)),
        dataReferente: new Date(currentDate),
        valorAgrupamento,
      });

      // Incrementa a data corretamente sem modificar a original
      currentDate = new Date(currentDate.getTime() + 24 * 60 * 60 * 1000);
    }

    return values;
  }

  private createMapData(
    startDate: Date,
    endDate: Date,
    mapType: (typeof this.MAP_TYPES)[number],
  ): DataContent[] {
    const mapData: DataContent[] = [];
    const baseAgrupamentos = ['bacia', 'submercado', 'ree'] as const;

    if (mapType === 'chuva') {
      const subbaciaValues: ValorBase[] = [];
      for (const subBacia of this.AGRUPAMENTOS.subbacia) {
        subbaciaValues.push(
          ...this.generateValoresForPeriod(
            startDate,
            endDate,
            subBacia,
            mapType,
          ),
        );
      }
      mapData.push({
        agrupamento: 'subbacia',
        valoresMapa: subbaciaValues,
      });
    }

    for (const agrupamento of baseAgrupamentos) {
      const values: ValorBase[] = [];
      for (const local of this.AGRUPAMENTOS[agrupamento]) {
        values.push(
          ...this.generateValoresForPeriod(startDate, endDate, local, mapType),
        );
      }
      mapData.push({
        agrupamento,
        valoresMapa: values,
      });
    }

    return mapData;
  }

  async seed(): Promise<{ success: boolean; message: string }> {
    try {
      const documents: Map[] = [];
      const startDate = new Date();
      startDate.setUTCHours(0, 0, 0, 0);

      for (const modelo of this.MODELOS) {
        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + this.MODEL_HORIZONS[modelo]);

        for (const mapType of this.MAP_TYPES) {
          for (const priority of this.PRIORITIES) {
            for (const grupo of this.GRUPOS) {
              for (const rodada of this.RODADAS) {
                const hasMembers = mapType === 'chuva' && modelo !== 'ETA';
                const membros = hasMembers
                  ? this.generateRandomMembers(2)
                  : ['00'];

                for (const membro of membros) {
                  for (const viez of [true, false]) {
                    const bases = ['vazao', 'ena'].includes(mapType)
                      ? this.PROPAGATION_BASES
                      : [null];

                    for (const base of bases) {
                      const mapData = {
                        dataRodada: startDate,
                        dataFinal: endDate,
                        mapName: this.generateMapName({
                          modelo,
                          viez,
                          grupo,
                          dataRodada: startDate,
                          mapType,
                          propagationBase: base,
                          priority,
                          rodada,
                          membro,
                          generationProcess: ['vazao', 'ena'].includes(mapType)
                            ? this.GENERATION_PROCESSES[
                                Math.floor(
                                  Math.random() *
                                    this.GENERATION_PROCESSES.length,
                                )
                              ]
                            : null,
                        }),
                        mapType,
                        idType: Math.random().toString(36).substring(7),
                        modelo: modelo as ModeloEnum,
                        priority,
                        grupo,
                        rodada,
                        viez,
                        membro,
                        color: this.MODEL_COLORS[modelo],
                        measuringUnit: this.MEASURING_UNITS[mapType],
                        propagationBase: base,
                        generationProcess: ['vazao', 'ena'].includes(mapType)
                          ? this.GENERATION_PROCESSES[
                              Math.floor(
                                Math.random() *
                                  this.GENERATION_PROCESSES.length,
                              )
                            ]
                          : null,
                        graphType: this.GRAPH_TYPES[mapType],
                        data: this.createMapData(startDate, endDate, mapType),
                      };

                      // const map = new this.mapModel(mapData);
                      const saved = await this.mapService.create(mapData);
                      documents.push(saved);

                      if (documents.length >= 5000) {
                        return {
                          success: true,
                          message: `Successfully inserted ${documents.length} maps`,
                        };
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }

      return {
        success: true,
        message: `Successfully inserted ${documents.length} maps`,
      };
    } catch (error) {
      console.error('Error during seeding:', error);
      return {
        success: false,
        message: `Error inserting maps: ${error.message}`,
      };
    }
  }
}
