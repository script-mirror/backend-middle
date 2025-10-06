import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';
import { PluviaService } from './pluvia.service';
import { ResultadoService } from './resultado.service';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Previsao } from './schemas/previsao.schema';

@Injectable()
export class SchedulerService {
    private readonly logger = new Logger(SchedulerService.name);
    private isRunning = false; // Flag to prevent overlapping executions

    constructor(
        private readonly configService: ConfigService,
        private readonly pluviaService: PluviaService,
        private readonly resultadoService: ResultadoService,
        @InjectModel(Previsao.name, 'pluvia-importer') private previsaoModel: Model<Previsao>
    ) {}

    /**
     * Unified scheduler: Runs all steps every 5 minutes
     * Step 1: Import data from Pluvia API
     * Step 2: Download files that haven't been downloaded yet  
     * Step 3: Extract zip files that haven't been extracted yet
     * Step 4: Process extracted data and send to backend
     */
    @Cron('0 */5 * * * *', {
        name: 'pluvia-full-pipeline',
        timeZone: 'America/Sao_Paulo'
    })
    async scheduledFullPipeline(): Promise<void> {
        // Check if automatic pipeline is disabled via environment variable
        const isDisabled = this.configService.get<string>('DISABLE_AUTO_PIPELINE') === 'true';
        if (isDisabled) {
            this.logger.log('⚠️  Automatic pipeline is disabled via DISABLE_AUTO_PIPELINE environment variable');
            return;
        }

        // Check if another execution is already running
        if (this.isRunning) {
            this.logger.warn('⚠️  Pluvia pipeline is already running, skipping this execution');
            return;
        }

        this.logger.log('=== SCHEDULED PLUVIA FULL PIPELINE STARTING ===');
        
        this.isRunning = true; // Mark as running
        
        try {
            await this.runFullPipeline();
            this.logger.log('✓ Scheduled full pipeline completed successfully');
        } catch (error) {
            this.logger.error(`✗ Error in scheduled full pipeline: ${error.message}`, error.stack);
        } finally {
            this.isRunning = false; // Always reset the flag
        }
        
        this.logger.log('=== SCHEDULED PLUVIA FULL PIPELINE COMPLETED ===\n');
    }

    /**
     * Step 1: Import data from Pluvia API
     * Manual execution only (no longer scheduled individually)
     */
    private async scheduleImportData(): Promise<void> {
        this.logger.log('=== STEP 1: IMPORTING DATA FROM PLUVIA ===');
        
        try {
            const today = new Date();
            this.logger.log(`Importing data for date: ${today.toLocaleDateString('pt-BR')}`);
            
            await this.pluviaService.importDataFromPluvia(today);
            
            this.logger.log('✓ Data import from Pluvia completed successfully');
        } catch (error) {
            this.logger.error(`✗ Error importing data from Pluvia: ${error.message}`, error.stack);
        }
        
        this.logger.log('=== END OF STEP 1 ===\n');
    }

    /**
     * Step 2: Download files that haven't been downloaded yet
     * Manual execution only (no longer scheduled individually)
     */
    private async scheduleDownloadFiles(): Promise<void> {
        this.logger.log('=== STEP 2: DOWNLOADING FILES FROM PLUVIA ===');
        
        try {
            // Use PluviaService method to avoid duplication
            const previsoesComResultados = await this.pluviaService.buscarPrevisoesComResultadosNaoProcessados();
            const previsoesParaDownload = this.resultadoService.filtrarPrevisoesParaDownload(previsoesComResultados);
            
            this.logger.log(`Found ${previsoesParaDownload.length} of ${previsoesComResultados.length} forecasts that need downloading`);
            
            if (previsoesParaDownload.length === 0) {
                this.logger.log('No forecasts need downloading at this time');
                return;
            }

            // Download files for each forecast
            for (const previsao of previsoesParaDownload) {
                try {
                    this.logger.log(`Downloading files for forecast ${previsao.id}...`);
                    await this.resultadoService.downloadPluviaToS3(previsao);
                    this.logger.log(`✓ Download completed for forecast ${previsao.id}`);
                } catch (error) {
                    this.logger.error(`✗ Error downloading forecast ${previsao.id}: ${error.message}`);
                }
            }
            
            this.logger.log('✓ File download phase completed');
        } catch (error) {
            this.logger.error(`✗ Error in download phase: ${error.message}`, error.stack);
        }
        
        this.logger.log('=== END OF STEP 2 ===\n');
    }

    /**
     * Step 3: Extract zip files that haven't been extracted yet
     * Manual execution only (no longer scheduled individually)
     */
    private async scheduleExtractFiles(): Promise<void> {
        this.logger.log('=== STEP 3: EXTRACTING ZIP FILES ===');
        
        try {
            // Use PluviaService method to avoid duplication
            const previsoesComResultados = await this.pluviaService.buscarPrevisoesComResultadosNaoProcessados();
            const previsoesParaExtracao = this.resultadoService.filtrarPrevisoesParaExtracao(previsoesComResultados);
            
            this.logger.log(`Found ${previsoesParaExtracao.length} of ${previsoesComResultados.length} forecasts that need extraction`);
            
            if (previsoesParaExtracao.length === 0) {
                this.logger.log('No forecasts need extraction at this time');
                return;
            }

            // Extract files for each forecast
            for (const previsao of previsoesParaExtracao) {
                try {
                    this.logger.log(`Extracting files for forecast ${previsao.id}...`);
                    await this.resultadoService.extractFilesToS3(previsao);
                    this.logger.log(`✓ Extraction completed for forecast ${previsao.id}`);
                } catch (error) {
                    this.logger.error(`✗ Error extracting forecast ${previsao.id}: ${error.message}`);
                }
            }
            
            this.logger.log('✓ File extraction phase completed');
        } catch (error) {
            this.logger.error(`✗ Error in extraction phase: ${error.message}`, error.stack);
        }
        
        this.logger.log('=== END OF STEP 3 ===\n');
    }

    /**
     * Step 4: Process extracted data and send to backend
     * Manual execution only (no longer scheduled individually)
     */
    private async scheduleProcessResults(): Promise<void> {
        this.logger.log('=== STEP 4: PROCESSING EXTRACTED DATA ===');
        
        try {
            // Use PluviaService method to avoid duplication
            const previsoesComResultados = await this.pluviaService.buscarPrevisoesComResultadosNaoProcessados();
            
            this.logger.log(`Found ${previsoesComResultados.length} forecasts to process`);
            
            if (previsoesComResultados.length === 0) {
                this.logger.log('No forecasts need processing at this time');
                return;
            }

            // Process each forecast
            for (const previsao of previsoesComResultados) {
                try {
                    this.logger.log(`Processing data for forecast ${previsao.id}...`);
                    
                    // Refresh forecast data to get updated S3 locations
                    const previsaoAtualizada = await this.previsaoModel.findOne({ id: previsao.id });
                    if (previsaoAtualizada) {
                        await this.resultadoService.processarResultado(previsaoAtualizada);
                        this.logger.log(`✓ Processing completed for forecast ${previsao.id}`);
                    }
                } catch (error) {
                    this.logger.error(`✗ Error processing forecast ${previsao.id}: ${error.message}`);
                }
            }
            
            this.logger.log('✓ Data processing phase completed');
        } catch (error) {
            this.logger.error(`✗ Error in processing phase: ${error.message}`, error.stack);
        }
        
        this.logger.log('=== END OF STEP 4 ===\n');
    }

    /**
     * Manual trigger for immediate import
     * Can be called via API or other services
     */
    async manualImportData(date?: Date): Promise<void> {
        this.logger.log('=== MANUAL DATA IMPORT TRIGGERED ===');
        
        try {
            const targetDate = date || new Date();
            this.logger.log(`Manual import for date: ${targetDate.toLocaleDateString('pt-BR')}`);
            
            await this.pluviaService.importDataFromPluvia(targetDate);
            
            this.logger.log('✓ Manual data import completed successfully');
        } catch (error) {
            this.logger.error(`✗ Error in manual data import: ${error.message}`, error.stack);
            throw error;
        }
    }

    /**
     * Manual trigger for immediate download
     */
    async manualDownloadFiles(): Promise<void> {
        this.logger.log('=== MANUAL FILE DOWNLOAD TRIGGERED ===');
        await this.scheduleDownloadFiles();
    }

    /**
     * Manual trigger for immediate extraction
     */
    async manualExtractFiles(): Promise<void> {
        this.logger.log('=== MANUAL FILE EXTRACTION TRIGGERED ===');
        await this.scheduleExtractFiles();
    }

    /**
     * Manual trigger for immediate processing
     */
    async manualProcessResults(): Promise<void> {
        this.logger.log('=== MANUAL RESULT PROCESSING TRIGGERED ===');
        await this.scheduleProcessResults();
    }

    /**
     * Run all steps in sequence (equivalent to the original processarResultados method)
     * Useful for testing or manual execution
     */
    async runFullPipeline(date?: Date): Promise<void> {
        this.logger.log('=== RUNNING FULL PLUVIA PIPELINE ===');
        return null;
        try {
            // Step 1: Import data
            await this.manualImportData(date);
            
            // Step 2: Download files
            await this.manualDownloadFiles();
            
            // Step 3: Extract files
            await this.manualExtractFiles();
            
            // Step 4: Process results
            await this.manualProcessResults();
            
            this.logger.log('✓ Full pipeline completed successfully');
        } catch (error) {
            this.logger.error(`✗ Error in full pipeline: ${error.message}`, error.stack);
            throw error;
        }
        
        this.logger.log('=== FULL PIPELINE COMPLETED ===');
    }

    /**
     * Health check method to verify scheduler status
     */
    async getSchedulerStatus(): Promise<{
        schedule: string;
        timezone: string;
        lastRun?: Date;
    }> {
        return {
            schedule: '0 */5 * * * * (Every 5 minutes - unified pipeline)',
            timezone: 'America/Sao_Paulo',
            lastRun: new Date()
        };
    }
}