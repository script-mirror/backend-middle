import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Previsao } from './schemas/previsao.schema';

@Injectable()
export class FileProcessingService {
    constructor(
        @InjectModel(Previsao.name, 'pluvia-importer') private previsaoModel: Model<Previsao>,
    ) {}

    /**
     * Mark a file as processed by updating its dataProcessamento timestamp
     * @param previsaoId ID of the previsao
     * @param resultadoId ID of the resultado
     * @param file File object to mark as processed
     */
    async markFileAsProcessed(previsaoId: number, resultadoId: number, file: { fileName?: string; s3Key: string; dataProcessamento?: Date; }) {
        await this.previsaoModel.updateOne(
            {
                id: previsaoId,
                'resultados.id': resultadoId,
                'resultados.s3Location.extractedFiles.s3Key': file.s3Key
            },
            {
                $set: {
                    'resultados.$[outer].s3Location.extractedFiles.$[inner].dataProcessamento': new Date()
                }
            },
            {
                arrayFilters: [
                    { 'outer.id': resultadoId },
                    { 'inner.s3Key': file.s3Key }
                ]
            }
        );
        console.log(`File ${file.fileName || file.s3Key} marked as processed in database`);
    }
}