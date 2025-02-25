import { Controller, Post, UseGuards } from '@nestjs/common';
import { SeederService } from './seeder.service';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { BasicAuthGuard } from '../shared/auth/basic-auth.guard';
import { Authentication } from '@nestjs-cognito/auth';

@Controller('seeder')
export class SeederController {
  constructor(private readonly seederService: SeederService) {}

  @Post('/inserir-dados-aleatorios')
  @ApiOperation({ summary: 'Inserir dados mocados no banco para teste' })
  @ApiResponse({ status: 201, description: 'Dados inseridos com sucesso.' })
  async inserirDadosAleatorios() {
    return await this.seederService.seedDatabase();
  }
}