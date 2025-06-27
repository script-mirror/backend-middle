import { Controller, Get, Query, ParseArrayPipe } from '@nestjs/common';
import { ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { MapService } from './map.service';

class MapItem {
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

export class ModelResponse {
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
  mapasDisponiveis: MapItem[];
}

@Controller('model')
// @Authentication() //comente essa linha para testar local sem auth
@ApiTags('model')
export class ModelController {
  constructor(private readonly mapService: MapService) {}

  @Get()
  @ApiResponse({ type: ModelResponse })
  @ApiQuery({
    name: 'datas',
    required: true,
    type: [String],
    isArray: true,
    description: 'Um array de datas no formato: YYYY-MM-DD',
  })
  async findAllMetaDataByDataRodada(
    @Query('datas', new ParseArrayPipe({ items: String, separator: ',' }))
    datesList: string[],
  ): Promise<ModelResponse> {
    console.log(
      `Requisição feita para "findAllMetaDataByDataRodada" com as datas: ${datesList}`,
    );

    return await this.mapService.findAllMetaDataByDataRodada(datesList);
  }
}
