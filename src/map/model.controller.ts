import { Controller, Get, Query, ParseArrayPipe } from '@nestjs/common';
import { ApiQuery, ApiResponse, ApiTags, ApiOperation } from '@nestjs/swagger';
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
@ApiTags('model')
export class ModelController {
  constructor(private readonly mapService: MapService) {}

  @Get()
  @ApiOperation({
    summary: 'Buscar filtros e mapas do modelo',
    description:
      'A requisição é responsável por dar um get em todos os valores necessários para filtrar os modelos e consequentemente os mapas pertencentes a eles.',
  })
  @ApiResponse({ type: ModelResponse })
  @ApiQuery({
    name: 'datas',
    required: true,
    type: [String],
    isArray: true,
    description: 'Um array de datas no formato: YYYY-MM-DD',
  })
  async findModelFiltersAndMaps(
    @Query('datas', new ParseArrayPipe({ items: String, separator: ',' }))
    datesList: string[],
  ): Promise<ModelResponse> {
    console.log(
      `Requisição feita para "findModelFiltersAndMaps" com as datas: ${datesList}`,
    );

    return await this.mapService.findModelFiltersAndMaps(datesList);
  }
}
