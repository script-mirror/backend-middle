import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Datapoint } from '../datapoint/entities/datapoint.entity';
import { Model } from 'mongoose';
import { faker } from '@faker-js/faker';
import { addDays } from 'date-fns';

@Injectable()
export class SeederService {
    constructor(
        @InjectModel(Datapoint.name) private readonly datapointModel: Model<Datapoint>,
    ) {}

    async inserirDadosAleatorios() {
        const mockedDataPoints = [];

        const modelos = ['ETA', 'EC', 'PCONJUNTO', 'GEFS', 'GFS', 'PMEDIA']

        // Inserindo a simulação de "4 meses" de dados:
        for (const modelo of modelos){
          for (let i = 0; i < 120; i++) {
            const grupo = faker.helpers.arrayElement(['RZ', 'ONS']);
            const membro = faker.number.int({ min: 0, max: 100 });
            const viez = faker.datatype.boolean() ? 'V' : 'F';

  
            // Inserção de valores de ETA
            mockedDataPoints.push({
              datetime: addDays(new Date(), i),
              submercado: faker.helpers.arrayElement(['N', 'NE', 'S', 'SE']),
              valor: faker.number.int({ min: 0, max: 1000 }),
              measuringUnit: faker.helpers.arrayElement(['MWmed', '%MLT']),
              map_name: `${grupo}_${modelo}_${membro}_${viez === 'V' ? 'semvies' : 'comvies'}`,
              ree: faker.helpers.arrayElement(['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8']),
              modelo: modelo,
              grupo: grupo,
              rodada: faker.helpers.arrayElement(['00', '04', '08', '12']),
              viez: viez,
              ano_merge: faker.date.past().getFullYear().toString(),
              analise_agrupamento: faker.helpers.arrayElement(['Subbacia', 'Submercado', 'REE']),
              membro: membro
            });
          }
        }
        

        await this.datapointModel.insertMany(mockedDataPoints);
        return { message: 'Dados inseridos com sucesso' };
    }
}