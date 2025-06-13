import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { PluviaAuthService } from './pluvia-auth.service';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Previsao, ResultadoModel } from './schemas/previsao.schema';
import AdmZip from 'adm-zip';
import { ConfigService } from '@nestjs/config';
import { S3Service } from 'src/common/services/s3.service';
import { EnaProcessor } from './ena/ena.processor';

@Injectable()
export class ResultadoService {
    constructor(
        private readonly httpService: HttpService,
        private readonly authService: PluviaAuthService,
        @InjectModel(Previsao.name, 'pluvia-importer') private previsaoModel: Model<Previsao>,
        private readonly configService: ConfigService,
        private readonly s3Service: S3Service,
        private readonly enaProcessor: EnaProcessor
    ) {
        this.s3Service.setBucketName(this.configService.get('AWS_PLUVIA_IMPORTER_S3_BUCKET'));
    }

    /**
     * Processa todos os resultados de uma previsão baseado no tipo
     * @param previsao Previsão
     */
    async processarResultado(previsao: Previsao): Promise<void> {
        const resultadosNaoProcessados = this.getResultadosNaoProcessados(previsao);

        console.log(`Processando ${resultadosNaoProcessados.length} resultados da previsão ${previsao.id}`);

        for (const resultado of resultadosNaoProcessados) {
            try {
                await this.processarResultadoPorTipo(resultado, previsao);
                

            } catch (error) {
                console.error(`Erro ao processar resultado ${resultado.id}: ${error.message}`);
            }
        }
    }

    /**
     * Processa um resultado específico baseado no seu tipo
     * @param resultado Resultado a ser processado
     * @param previsao Previsão que contém o resultado
     */
    private async processarResultadoPorTipo(resultado: ResultadoModel, previsao: Previsao): Promise<void> {
        console.log(`Processando resultado ${resultado.id} do tipo '${resultado.nome}' da previsão ${previsao.id}`);

        switch (resultado.nome) {
            case 'ENA':
                await this.enaProcessor.process(resultado, previsao);
                break;

            default:
                throw new Error(`Tipo de resultado '${resultado.nome}' não é suportado para processamento`);
        }
    }

    /**
     * Processa especificamente um resultado do tipo ENA
     * @param resultado Resultado ENA
     * @param previsao Previsão que contém o resultado
     */
    private async processarResultadoENA(resultado: ResultadoModel): Promise<void> {
        // Check if S3 location exists instead of dados
        if (!resultado.s3Location) {
            throw new Error(`Localização S3 do resultado ${resultado.id} não encontrada`);
        }
        // const a = resultado.processado

        console.log(`Processando resultado ENA ${resultado.id} com arquivos em S3:`);
        console.log(`Zip file: ${resultado.s3Location.zipFile}`);
        console.log(`Extracted files: ${resultado.s3Location.extractedFiles.length} arquivos`);
        
        resultado.s3Location.extractedFiles.forEach(file => {
            console.log(`- ${file.fileName} (S3 Key: ${file.s3Key})`);
            // this.processarArquivoIndividual(file.s3Key, file.fileName);
        });
        
        
        
        // Here you can add any additional processing logic for ENA results
        // For example, reading specific files from S3, processing data, etc.
        // this.markFileAsProcessed();
    }


    /**
     * Download files from Pluvia and store zip files in S3 (without extracting)
     * @param previsao Previsão
     * @returns True if all downloads were successful
     */
    async downloadPluviaToS3(previsao: Previsao): Promise<boolean> {
        try {
            const token = await this.authService.getToken();

            for (const resultado of previsao.resultados) {
                // Skip if files are already downloaded (check if s3Location exists)
                if (resultado.s3Location) {
                    console.log(`Resultado ${resultado.id} já possui arquivos no S3. Pulando download.`);
                    continue;
                }

                // Verifica se o tipo de resultado é suportado
                if (!this.isTipoResultadoSuportado(resultado.nome)) {
                    console.warn(`Tipo de resultado '${resultado.nome}' não é suportado. Pulando resultado ${resultado.id}`);
                    continue;
                }

                // URL para obter dados de um resultado específico
                const url = `https://api.pluvia.app/v2/resultados/${resultado.id}`;
                const response = await firstValueFrom(
                    this.httpService.get(url, {
                        headers: {
                            'accept': '*/*',
                            'authorization': `Bearer ${token}`,
                            'cache-control': 'no-cache',
                            'pragma': 'no-cache'
                        },
                        responseType: 'arraybuffer' // Para lidar com o download do arquivo zip
                    })
                );

                // Try to get original filename from Content-Disposition header
                let originalFilename = '';
                const contentDisposition = response.headers['content-disposition'];
                if (contentDisposition) {
                    const filenameMatch = contentDisposition.match(/filename="?([^"]*)"?/);
                    if (filenameMatch && filenameMatch[1]) {
                        originalFilename = filenameMatch[1].split(';')[0]; // Remove any semicolon and subsequent parameters
                        console.log(`Original filename from headers: ${originalFilename}`);
                    }
                }

                // Generate filename for the zip file, use original if available
                const filename = originalFilename || `${resultado.nome}_${resultado.id}_${Date.now()}`;
                const zipKey = `${previsao.id}/${resultado.id}/${filename}`;

                // Upload the zip file to S3
                await this.s3Service.uploadFile(zipKey, response.data, 'application/zip');
                console.log(`Arquivo zip ${filename}.zip do resultado ${resultado.id} enviado para S3 com sucesso`);

                // Store only the zip location in MongoDB (without extracting yet)
                const s3Location = {
                    zipFile: `s3://${this.s3Service.bucketName}/${zipKey}`,
                    extractedFiles: [] // Will be populated during extraction phase
                };

                await this.previsaoModel.updateOne(
                    { id: previsao.id, 'resultados.id': resultado.id },
                    {
                        $set: {
                            'resultados.$.s3Location': s3Location,
                        },
                        $unset: {
                            'resultados.$.dados': 1 // Remove the data field if it exists
                        }
                    }
                );

                console.log(`Localização S3 do zip do resultado ${resultado.id} (${resultado.nome}) da previsão ${previsao.id} armazenada com sucesso`);
            }
            return true;
        } catch (error) {
            console.error(`Erro ao baixar e armazenar resultados da previsão ${previsao.id}: ${error.message}`);
            throw error;
        }
    }

    /**
     * Extract zip files from S3 and store individual files in S3
     * @param previsao Previsão
     * @returns True if all extractions were successful
     */
    async extractFilesToS3(previsao: Previsao): Promise<boolean> {
        try {
            for (const resultado of previsao.resultados) {
                // Skip if not supported or no zip file
                if (!this.isTipoResultadoSuportado(resultado.nome) || !resultado.s3Location?.zipFile) {
                    continue;
                }

                // Skip if already extracted
                if (resultado.s3Location.extractedFiles.length > 0) {
                    console.log(`Resultado ${resultado.id} já possui arquivos extraídos. Pulando extração.`);
                    continue;
                }

                console.log(`Extraindo arquivos do resultado ${resultado.id} da previsão ${previsao.id}`);

                // Download zip file from S3
                const zipKey = resultado.s3Location.zipFile.replace(`s3://${this.s3Service.bucketName}/`, '');
                const zipData = await this.s3Service.downloadFileAsBuffer(zipKey);

                // Extract and upload individual files
                const extractedFiles = await this.extractAndUploadFiles(zipData, previsao.id.toString(), resultado.id.toString());

                // Update MongoDB with extracted files info
                await this.previsaoModel.updateOne(
                    { id: previsao.id, 'resultados.id': resultado.id },
                    {
                        $set: {
                            'resultados.$.s3Location.extractedFiles': extractedFiles.map(file => ({
                                fileName: file.fileName,
                                s3Key: file.s3Key,
                                dataProcessamento: null // Not processed yet
                            }))
                        }
                    }
                );

                console.log(`Arquivos do resultado ${resultado.id} extraídos e armazenados no S3 com sucesso`);
            }
            return true;
        } catch (error) {
            console.error(`Erro ao extrair arquivos da previsão ${previsao.id}: ${error.message}`);
            throw error;
        }
    }


    /**
     * Extrai arquivos do zip e faz upload para S3
     * @param zipData Dados do arquivo zip
     * @param previsaoId ID da previsão
     * @param resultadoId ID do resultado
     * @returns Array com metadados dos arquivos extraídos
     */
    private async extractAndUploadFiles(zipData: Buffer, previsaoId: string, resultadoId: string): Promise<Array<{fileName: string, s3Key: string}>> {
        const zip = new AdmZip(zipData);
        const extractedFiles: Array<{fileName: string, s3Key: string}> = [];

        const entries = zip.getEntries();
        for (const entry of entries) {
            if (!entry.isDirectory) {
                const fileKey = `${previsaoId}/${resultadoId}/extractedfiles/${entry.entryName}`;
                
                await this.s3Service.uploadFile(fileKey, entry.getData());
                extractedFiles.push({
                    fileName: entry.entryName,
                    s3Key: fileKey
                });
                console.log(`Arquivo extraído ${entry.entryName} enviado para S3: ${fileKey}`);
            }
        }

        return extractedFiles;
    }


    /**
     * Verifica se uma previsão precisa de download
     * @param previsao Previsão para verificar
     * @returns True se precisa de download
     */
    precisaDownload(previsao: Previsao): boolean {
        return previsao.resultados.some(resultado => {
            // Verifica se o tipo é suportado e se não tem s3Location (não foi baixado)
            return this.isTipoResultadoSuportado(resultado.nome) && !resultado.s3Location;
        });
    }

    /**
     * Filtra previsões que ainda não foram baixadas
     * @param previsoes Lista de previsões para verificar
     * @returns Lista de previsões que ainda precisam ser baixadas
     */
    filtrarPrevisoesParaDownload(previsoes: Previsao[]): Previsao[] {
        return previsoes.filter(previsao => this.precisaDownload(previsao));
    }

    /**
     * Verifica se uma previsão precisa de extração
     * @param previsao Previsão para verificar
     * @returns True se precisa de extração
     */
    precisaExtracao(previsao: Previsao): boolean {
        return previsao.resultados.some(resultado => {
            // Verifica se o tipo é suportado, se tem zip baixado mas não tem arquivos extraídos
            return this.isTipoResultadoSuportado(resultado.nome) && 
                   resultado.s3Location?.zipFile && 
                   (!resultado.s3Location.extractedFiles || resultado.s3Location.extractedFiles.length === 0);
        });
    }

    /**
     * Filtra previsões que ainda não foram extraídas
     * @param previsoes Lista de previsões para verificar
     * @returns Lista de previsões que ainda precisam ser extraídas
     */
    filtrarPrevisoesParaExtracao(previsoes: Previsao[]): Previsao[] {
        return previsoes.filter(previsao => this.precisaExtracao(previsao));
    }

    /**
     * Verifica se um tipo de resultado é suportado
     * @param tipoResultado Nome do tipo de resultado
     * @returns Verdadeiro se o tipo é suportado
     */
    private isTipoResultadoSuportado(tipoResultado: string): boolean {
        const tiposSuportados = this.getTiposResultadoSuportados();
        return tiposSuportados.includes(tipoResultado);
    }

    /**
     * Retorna lista de tipos de resultado suportados
     * @returns Array com os tipos de resultado suportados
     */
    private getTiposResultadoSuportados(): string[] {
        return ['ENA'];
    }

    /**
     * Busca resultados não processados, opcionalmente filtrados por tipo
     * @param previsao Previsão
     * @param tipoFiltro Tipo específico para filtrar (opcional)
     * @returns Lista de resultados não processados
     */
    getResultadosNaoProcessados(previsao: Previsao, tipoFiltro?: string) {
        const tiposSuportados = this.getTiposResultadoSuportados();
        return previsao.resultados.filter(resultado => {
            const isTipoSuportado = tipoFiltro ? resultado.nome === tipoFiltro : tiposSuportados.includes(resultado.nome);
            return isTipoSuportado
        });
    }

    /**
     * Verifica se uma previsão tem resultados não processados, opcionalmente filtrados por tipo
     * @param previsao Previsão
     * @param tipoFiltro Tipo específico para filtrar (opcional)
     * @returns Verdadeiro se há resultados não processados
     */
    temResultadosNaoProcessados(previsao: Previsao, tipoFiltro?: string): boolean {
        return this.getResultadosNaoProcessados(previsao, tipoFiltro).length > 0;
    }


    /**
     * Converte um stream em buffer
     * @param stream Stream de dados
     * @returns Promise<Buffer>
     */
    private async streamToBuffer(stream: any): Promise<Buffer> {
        const chunks: any[] = [];
        return new Promise((resolve, reject) => {
            stream.on('data', (chunk: any) => chunks.push(chunk));
            stream.on('error', reject);
            stream.on('end', () => resolve(Buffer.concat(chunks)));
        });
    }

}