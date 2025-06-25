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
        try {
            // First, find the document to get the array indices
            const doc = await this.previsaoModel.findOne({ id: previsaoId }).lean();
            if (!doc) {
                throw new Error(`Previsao with id ${previsaoId} not found`);
            }

            // Find the resultado index
            const resultadoIndex = doc.resultados.findIndex(r => r.id === resultadoId);
            if (resultadoIndex === -1) {
                throw new Error(`Resultado with id ${resultadoId} not found in previsao ${previsaoId}`);
            }

            // Find the file index in extractedFiles
            const resultado = doc.resultados[resultadoIndex];
            if (!resultado.s3Location?.extractedFiles) {
                throw new Error(`No extractedFiles found for resultado ${resultadoId} in previsao ${previsaoId}`);
            }

            const fileIndex = resultado.s3Location.extractedFiles.findIndex(f => f.s3Key === file.s3Key);
            if (fileIndex === -1) {
                throw new Error(`File with s3Key ${file.s3Key} not found in resultado ${resultadoId}`);
            }

            // Use direct path update with specific array indices
            const updatePath = `resultados.${resultadoIndex}.s3Location.extractedFiles.${fileIndex}.dataProcessamento`;
            const result = await this.previsaoModel.updateOne(
                { id: previsaoId },
                {
                    $set: {
                        [updatePath]: new Date()
                    }
                }
            );

            if (result.matchedCount === 0) {
                throw new Error(`No document matched for previsao ${previsaoId}`);
            }

            if (result.modifiedCount === 0) {
                console.warn(`Document matched but not modified for previsao ${previsaoId}, file ${file.s3Key}`);
            }

        } catch (error) {
            console.error(`Error marking file as processed: ${error.message}`);
            console.error('Parameters:', { previsaoId, resultadoId, file });
            throw error;
        }
    }
}