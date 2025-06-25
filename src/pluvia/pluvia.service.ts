import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { PluviaAuthService } from './pluvia-auth.service';
import { PluviaPrevisaoDto } from './dto/pluvia-previsao.dto';
import { ProcessarResultadoResponseDto } from './dto/processar-resultado-response.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Previsao } from './schemas/previsao.schema';
import { ResultadoService } from './resultado.service';

@Injectable()
export class PluviaService {
    private readonly logger = new Logger(PluviaService.name);

    constructor(
        private readonly httpService: HttpService,
        private readonly authService: PluviaAuthService,
        @InjectModel(Previsao.name, 'pluvia-importer') private previsaoModel: Model<Previsao>,
        private readonly resultadoService: ResultadoService
    ) {}

    async importDataFromPluvia(date = new Date()): Promise<void> {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        const formattedDate = `${day}/${month}/${year}`; // Format date as DD/MM/YYYY
        
        const previsoes = await this.getPrevisoesFromPluvia(formattedDate);
        await this.salvarPrevisoes(previsoes);
    }

    

    /**
     * Busca previsões que têm resultados não processados de tipos suportados
     * @returns Lista de previsões com resultados pendentes
     */
    async buscarPrevisoesComResultadosNaoProcessados(): Promise<Previsao[]> {
        // Use MongoDB aggregation pipeline for efficient filtering instead of loading everything into memory
        const tiposSuportados = ['ENA']; // Get from ResultadoService if needed
        
        const previsoes = await this.previsaoModel.aggregate([
            {
                $match: {
                    'resultados.nome': { $in: tiposSuportados }
                }
            },
            {
                $addFields: {
                    resultados: {
                        $filter: {
                            input: '$resultados',
                            cond: {
                                $and: [
                                    { $in: ['$$this.nome', tiposSuportados] },
                                    {
                                        $or: [
                                            // Has unprocessed files (files without dataProcessamento)
                                            {
                                                $anyElementTrue: {
                                                    $map: {
                                                        input: { $ifNull: ['$$this.s3Location.extractedFiles', []] },
                                                        in: { $eq: ['$$this.dataProcessamento', null] }
                                                    }
                                                }
                                            },
                                            // No s3Location at all (needs download)
                                            { $eq: ['$$this.s3Location', null] },
                                            // Has zipFile but no extractedFiles (needs extraction)
                                            {
                                                $and: [
                                                    { $ne: ['$$this.s3Location.zipFile', null] },
                                                    { $eq: [{ $size: { $ifNull: ['$$this.s3Location.extractedFiles', []] } }, 0] }
                                                ]
                                            }
                                        ]
                                    }
                                ]
                            }
                        }
                    }
                }
            },
            {
                $match: {
                    'resultados.0': { $exists: true } // Only return previsoes that have matching resultados
                }
            }
        ]).exec();
        
        return previsoes;
    }

    private async getPrevisoesFromPluvia(dataPrevisao: string): Promise<PluviaPrevisaoDto[]> {
        try {
            if (!dataPrevisao) {
                throw new Error('DataPrevisao é obrigatório');
            }
            
            if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dataPrevisao)) {
                throw new Error('DataPrevisao deve estar no formato DD/MM/YYYY');
            }
            
            const token = await this.authService.getToken();
            const baseUrl = 'https://api.pluvia.app/v2/previsoes';
            const params = dataPrevisao ? `?DataPrevisao=${encodeURIComponent(dataPrevisao)}` : '';
            const url = `${baseUrl}${params}`;
            
            const response = await firstValueFrom(
                this.httpService.get(url, {
                    headers: {
                        'accept': '*/*',
                        'authorization': `Bearer ${token}`
                    }
                })
            );
            
            // Adiciona objeto de controle a cada resultado
            // const previsoes = this.adicionarControleProcessamento(response.data);
            
            // Salva as previsões no MongoDB
            await this.salvarPrevisoes(response.data);
            
            return response.data as PluviaPrevisaoDto[];
        } catch (error) {
            throw new Error(`Erro ao obter previsões da Pluvia: ${error.message}`);
        }
    }

    /**
     * Salva as previsões no MongoDB
     * @param previsoes Lista de previsões para salvar
     */
    private async salvarPrevisoes(previsoes: PluviaPrevisaoDto[]): Promise<void> {
        try {
            for (const previsao of previsoes) {
                // Verifica se a previsão já existe
                const previsaoExistente = await this.previsaoModel.findOne({ id: previsao.id }).exec();
                
                if (previsaoExistente) {
                    continue; // Se já existe, pula para a próxima previsão
                } else {
                    // Cria uma nova previsão usando diretamente o objeto da API
                    const novaPrevisao = new this.previsaoModel({
                        ...previsao // Usa todos os campos exatamente como vêm da API
                    });
                    
                    await novaPrevisao.save();
                    this.logger.log(`Previsão ${previsao.id} salva no MongoDB`);
                }
            }
        } catch (error) {
            this.logger.error(`Erro ao salvar previsões no MongoDB: ${error.message}`, error.stack);
            throw error;
        }
    }
  

    /**
     * Adiciona objeto de controle para cada resultado nas previsões
     * @param previsoes Lista de previsões da API Pluvia
     * @returns Lista de previsões com objetos de controle adicionados
     */
    private adicionarControleProcessamento(previsoes: PluviaPrevisaoDto[]): PluviaPrevisaoDto[] {
        return previsoes.map(previsao => {
            // Adiciona informação de processamento para cada resultado
            const resultadosComControle = previsao.resultados.map(resultado => ({
                ...resultado,
                dataProcessamento: null
            }));
            
            return {
                ...previsao,
                resultados: resultadosComControle
            };
        });
    }

    /**
     * Busca uma previsão específica no MongoDB pelo ID
     * @param previsaoId ID da previsão
     * @returns A previsão encontrada ou null
     */
    async buscarPrevisaoPorId(previsaoId: number): Promise<Previsao | null> {
        try {
            return await this.previsaoModel.findOne({ id: previsaoId }).exec();
        } catch (error) {
            this.logger.error(`Erro ao buscar previsão por ID: ${error.message}`, error.stack);
            return null;
        }
    }

    /**
     * Lista todas as previsões armazenadas no MongoDB
     * @returns Lista de previsões
     */
    async listarPrevisoes(): Promise<Previsao[]> {
        try {
            return await this.previsaoModel.find().exec();
        } catch (error) {
            this.logger.error(`Erro ao listar previsões: ${error.message}`, error.stack);
            return [];
        }
    }
}
