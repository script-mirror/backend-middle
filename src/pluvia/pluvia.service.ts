import { Injectable } from '@nestjs/common';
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

    async processarResultados(): Promise<void> {
        try {
            console.log('=== INICIANDO PROCESSAMENTO SEQUENCIAL ===');
            
            // Phase 1: Get all previsões with unprocessed results (getPrevisoes equivalent)
            console.log('Fase 1: Buscando previsões com resultados não processados...');
            const previsoesComResultados = await this.buscarPrevisoesComResultadosNaoProcessados();
            console.log(`Encontradas ${previsoesComResultados.length} previsões para processar`);
            
            if (previsoesComResultados.length === 0) {
                console.log('Nenhuma previsão com resultados pendentes encontrada.');
                return;
            }
            
            // Phase 2: Download only files that haven't been downloaded yet
            console.log('\n=== Fase 2: DOWNLOAD - Baixando arquivos zip do Pluvia ===');
            const previsoesParaDownload = this.resultadoService.filtrarPrevisoesParaDownload(previsoesComResultados);
            console.log(`${previsoesParaDownload.length} de ${previsoesComResultados.length} previsões precisam de download`);

            for (const previsao of previsoesParaDownload) {
                try {
                    console.log(`Baixando arquivos da previsão ${previsao.id}...`);
                    await this.resultadoService.downloadPluviaToS3(previsao);
                    console.log(`✓ Download concluído para previsão ${previsao.id}`);
                } catch (error) {
                    console.error(`✗ Erro no download da previsão ${previsao.id}: ${error.message}`);
                }
            }
            console.log('=== FIM DA FASE DE DOWNLOAD ===\n');
            
            // Phase 3: Extract ALL zip files for ALL previsões
            console.log('=== Fase 3: EXTRAÇÃO - Extraindo todos os arquivos zip ===');
            for (const previsao of previsoesComResultados) {
                try {
                    console.log(`Extraindo arquivos da previsão ${previsao.id}...`);
                    await this.resultadoService.extractFilesToS3(previsao);
                    console.log(`✓ Extração concluída para previsão ${previsao.id}`);
                } catch (error) {
                    console.error(`✗ Erro na extração da previsão ${previsao.id}: ${error.message}`);
                }
            }
            console.log('=== FIM DA FASE DE EXTRAÇÃO ===\n');
            
            // Phase 4: Actually PROCESS the extracted data for ALL previsões
            console.log('=== Fase 4: PROCESSAMENTO - Processando dados extraídos ===');
            for (const previsao of previsoesComResultados) {
                try {
                    console.log(`Processando dados da previsão ${previsao.id}...`);
                    
                    // Refresh previsao data to get updated S3 locations
                    const previsaoAtualizada = await this.previsaoModel.findOne({ id: previsao.id });
                    if (previsaoAtualizada) {
                        await this.resultadoService.processarResultado(previsaoAtualizada);
                        // await this.resultadoService.marcarResultadoComoProcessado(previsaoAtualizada);
                        console.log(`✓ Processamento concluído para previsão ${previsao.id}`);
                    }
                } catch (error) {
                    console.error(`✗ Erro no processamento da previsão ${previsao.id}: ${error.message}`);
                }
            }
            console.log('=== FIM DA FASE DE PROCESSAMENTO ===\n');
            
            console.log('=== PROCESSAMENTO SEQUENCIAL CONCLUÍDO ===');
            
        } catch (error) {
            console.error(`Erro geral no processamento de resultados: ${error.message}`);
        }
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
                    console.log(`Previsão ${previsao.id} salva no MongoDB`);
                }
            }
        } catch (error) {
            console.error(`Erro ao salvar previsões no MongoDB: ${error.message}`);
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
            console.error(`Erro ao buscar previsão por ID: ${error.message}`);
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
            console.error(`Erro ao listar previsões: ${error.message}`);
            return [];
        }
    }
}
