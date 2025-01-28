import { Controller, Post, UseGuards } from '@nestjs/common';
import { SeederService } from './seeder.service';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { BasicAuthGuard } from '../shared/auth/basic-auth.guard';


@Controller('seeder')
// @UseGuards(BasicAuthGuard)
export class SeederController {
  constructor(private readonly seederService: SeederService) {}

  @Post('/inserir-dados-aleatorios')
  @ApiOperation({ summary: 'Inserir dados aleatorios no banco' })
  @ApiResponse({ status: 201, description: 'Dados inseridos com sucesso.' })
  async inserirDadosAleatorios() {
    return await this.seederService.inserirDadosAleatorios();
  }
}
