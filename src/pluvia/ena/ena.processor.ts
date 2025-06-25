import { Injectable, Logger } from '@nestjs/common';
import { MapTransformer } from './map-transformer';
import { ProcessedEnaResult } from '../dto/map.dto';
import { Readable } from 'stream';
import csv from 'csv-parser';
import { S3Service } from '../../common/services/s3.service';
import { ConfigService } from '@nestjs/config';
import { ResultadoModel, Previsao } from '../schemas/previsao.schema'
import { MapService } from '../../map/map.service';
import { FileProcessingService } from '../file-processing.service';

interface enaRowData {
    Tipo: string;
    Nome: string;
    Deck: string;
    Data: string;
    ENA_Percentual_MLT: string;
    ENA_MWmes: string;
}

@Injectable()
export class EnaProcessor {
    private readonly logger = new Logger(EnaProcessor.name);

    constructor(
        private readonly configService: ConfigService,
        private readonly s3Service: S3Service,
        private readonly mapTransformer: MapTransformer,
        private readonly mapService: MapService,
        private readonly fileProcessingService: FileProcessingService
    ) {
        this.s3Service.bucketName = this.configService.get<string>('S3_PLUVIA_IMPORTER_BUCKET_NAME');
    }

    /**
     * Process ENA (Energia Natural Afluente) data from all files
     * @param resultado Raw ENA data containing file information
     * @param previsao Forecast data
     * @returns Processed ENA result with maps and statistics
     */
    async process(resultado: ResultadoModel, previsao: Previsao): Promise<ProcessedEnaResult> {
        const processedResult: ProcessedEnaResult = {
            processedFiles: 0,
            maps: [],
            errors: []
        };

        try {
            // Process all extracted files
            for (const file of resultado.s3Location.extractedFiles) {
                try {
                    // Skip files that have already been processed
                    if (file.dataProcessamento) {
                        this.logger.debug(`Skipping already processed file: ${file.fileName} (processed on ${file.dataProcessamento})`);
                        continue;
                    }

                    let enaData: enaRowData[] = [];

                    // Files with ENAPREVS start directly with CSV data
                    if (file.fileName.includes('ENAPREVS')) {
                        continue; // Skip ENAPREVS files as they are processed separately
                        this.logger.log(`Processing ENAPREVS file: ${file.fileName}`);
                        enaData = await this.parseEnaPrevsCsvFile(file);
                    } 
                    // Files without ENAPREVS have 60 lines of metadata that need to be skipped
                    else {
                        this.logger.log(`Processing standard ENA file: ${file.fileName}`);
                        enaData = await this.parseStandardEnaFile(file);
                    }

                    // Transform data to map format - now returns array of two maps
                    const maps = this.mapTransformer.transformToMap(enaData, resultado, previsao);
                    
                    // Process each map separately
                    for (const map of maps) {
                        processedResult.maps.push(map);
                        
                        await this.mapService.create(map);
                    }

                    // Update processing timestamp in database
                    await this.fileProcessingService.markFileAsProcessed(previsao.id, resultado.id, file);
                    
                    processedResult.processedFiles++;

                } catch (fileError) {
                    const errorMessage = `Error processing file ${file.fileName}: ${fileError.message}`;
                    this.logger.error(errorMessage, fileError.stack);
                    processedResult.errors.push(errorMessage);
                }
            }

            this.logger.log(`ENA processing completed. Processed ${processedResult.processedFiles} files, created ${processedResult.maps.length} maps, ${processedResult.errors.length} errors`);
            
            return processedResult;
        } catch (error) {
            const errorMessage = `General processing error: ${error.message}`;
            this.logger.error(errorMessage, error.stack);
            processedResult.errors.push(errorMessage);
            throw error;
        }
    }

    /**
     * Process ENAPREVS files - no line skipping needed
     * @param file File to process
     * @returns Parsed ENA data array
     */
    private async parseEnaPrevsCsvFile(file: { fileName: string; s3Key: string; dataProcessamento?: Date; }): Promise<enaRowData[]> {
        this.logger.log(`Processing ENAPREVS CSV file: ${file.fileName}`);

        try {
            const fileBuffer = await this.s3Service.downloadFileAsBuffer(file.s3Key);
            const stream = Readable.from(fileBuffer);
            const results: enaRowData[] = [];

            return new Promise((resolve, reject) => {
                stream
                    .pipe(csv({
                        separator: ';',
                    }))
                    .on('data', (row) => {
                        // Ensure the row has the expected structure
                        const rowWithStructure: enaRowData = {
                            Tipo: row['Tipo'] || '',
                            Nome: row['Nome'] || '',
                            Deck: row['Deck'] || '',
                            Data: row['Data'] || '',
                            ENA_Percentual_MLT: row['ENA_Percentual_MLT'] || '',
                            ENA_MWmes: row['ENA_MWmes'] || ''
                        };
                        results.push(rowWithStructure);
                    })
                    .on('end', () => {
                        this.logger.log(`Finished processing ENAPREVS file ${file.fileName}. Total rows: ${results.length}`);
                        if (results.length > 0) {
                            this.logger.debug('Sample ENAPREVS row:', results[0]);
                        }
                        resolve(results);
                    })
                    .on('error', (error) => {
                        this.logger.error(`Error processing ENAPREVS CSV file ${file.fileName}:`, error.stack);
                        reject(error);
                    });
            });
        } catch (error) {
            this.logger.error(`Error downloading or processing ENAPREVS file ${file.fileName}:`, error.stack);
            throw error;
        }
    }

    /**
     * Process standard ENA files - skip 60 lines of metadata
     * @param file File to process
     * @returns Parsed ENA data array
     */
    private async parseStandardEnaFile(file: { fileName: string; s3Key: string; dataProcessamento?: Date; }): Promise<enaRowData[]> {
        this.logger.log(`Processing standard ENA CSV file: ${file.fileName}`);

        try {
            const fileBuffer = await this.s3Service.downloadFileAsBuffer(file.s3Key);
            const stream = Readable.from(fileBuffer);
            const results: enaRowData[] = [];

            return new Promise((resolve, reject) => {
                stream
                    .pipe(csv({
                        separator: ';',
                        skipLines: 60 // Skip 60 lines of metadata for standard ENA files
                    }))
                    .on('data', (row) => {
                        // Ensure the row has the expected structure
                        const rowWithStructure: enaRowData = {
                            Tipo: row['Tipo'] || '',
                            Nome: row['Nome'] || '',
                            Deck: row['Deck'] || '',
                            Data: row['Data'] || '',
                            ENA_Percentual_MLT: row['ENA_Percentual_MLT'] || '',
                            ENA_MWmes: row['ENA_MWmes'] || ''
                        };
                        // Convert all string values to lowercase
                        Object.keys(rowWithStructure).forEach(key => {
                            if (typeof rowWithStructure[key] === 'string') {
                                rowWithStructure[key] = rowWithStructure[key].toLowerCase();
                            }
                        });
                        results.push(rowWithStructure);
                    })
                    .on('end', () => {
                        this.logger.log(`Finished processing standard ENA file ${file.fileName}. Total rows: ${results.length}`);
                        if (results.length > 0) {
                            this.logger.debug('Sample ENA row:', results[0]);
                        }
                        resolve(results);
                    })
                    .on('error', (error) => {
                        this.logger.error(`Error processing standard ENA CSV file ${file.fileName}:`, error.stack);
                        reject(error);
                    });
            });
        } catch (error) {
            this.logger.error(`Error downloading or processing standard ENA file ${file.fileName}:`, error.stack);
            throw error;
        }
    }
}