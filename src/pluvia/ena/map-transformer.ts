import { Injectable, Logger } from '@nestjs/common';
import { Previsao, ResultadoModel } from '../schemas/previsao.schema';
import { CreateMapDto, MapaContentDto, ValorBaseDto } from '../../map/dto/create-map.dto';
import { MapTypeEnum } from '../../map/enums/map-type.enum';
import { ModeloEnum } from '../../map/enums/map-modelo-enum';

interface enaRowData {
    Tipo: string;
    Nome: string;
    Deck: string;
    Data: string;
    ENA_Percentual_MLT: string;
    ENA_MWmes: string;
}

@Injectable()
export class MapTransformer {
    private readonly logger = new Logger(MapTransformer.name);
    
    /**
     * Transform ENA data into two structured map formats (MWmes and Percentual MLT)
     * @param enaData Raw ENA data array
     * @param resultado Result model containing processing information
     * @param previsao Forecast model containing prediction data
     * @returns Array of two transformed map objects
     */
    transformToMap(enaData: enaRowData[], resultado: ResultadoModel, previsao: Previsao): CreateMapDto[] {
        // Extract unique values of Tipo from enaData
        const tiposUnicos = [...new Set(enaData.map(item => item.Tipo))];
        this.logger.debug('Tipos únicos encontrados:', tiposUnicos);

        // Group data by Tipo, Nome, and Data to collect both ENA values
        // Filter out items where Data is "MEDIA"
        const processedData = enaData
            .filter(item => item.Data && item.Data.toUpperCase() !== 'MEDIA')
            .reduce((acc, item) => {
                const key = `${item.Tipo}|${item.Nome}|${item.Data}`;
                
                if (!acc[key]) {
                    acc[key] = {
                        Tipo: item.Tipo,
                        Nome: item.Nome,
                        Deck: item.Deck,
                        Data: item.Data,
                        ENA_MWmes: item.ENA_MWmes,
                        ENA_Percentual_MLT: item.ENA_Percentual_MLT
                    };
                }
                
                return acc;
            }, {} as Record<string, enaRowData>);

        // Convert to array for easier processing
        const processedDataArray = Object.values(processedData);

        // Log some data for verification
        this.logger.log(`Processed ${processedDataArray.length} unique combinations of Tipo, Nome, and Data`);
        if (processedDataArray.length > 0) {
            this.logger.debug('Sample processed data:', processedDataArray[0]);
        }

        // Calculate dataFinal (farthest date available)
        let dataFinal: Date;
        
        // Early return to dataPrevisao if no processed data
        if (processedDataArray.length === 0) {
            dataFinal = this.convertBrazilianDateToDate(previsao.dataPrevisao);
        } else {
            const allDates = processedDataArray.map(item => this.convertBrazilianDateToDate(item.Data));
            const maxTime = Math.max(...allDates.map(date => date.getTime()));
            
            // Use maxTime if valid, otherwise fallback to dataPrevisao
            dataFinal = (maxTime !== -Infinity && !isNaN(maxTime)) 
                ? new Date(maxTime)
                : this.convertBrazilianDateToDate(previsao.dataPrevisao);
        }

        // Create data structure for ENA_MWmes
        const groupedByTipoMWmes = processedDataArray.reduce((acc, item) => {
            const agrupamento = item.Tipo.toLowerCase();
            if (!acc[agrupamento]) {
                acc[agrupamento] = [];
            }
            
            acc[agrupamento].push({
                valor: parseFloat(item.ENA_MWmes.replace(',', '.')) || 0,
                dataReferente: this.convertBrazilianDateToDate(item.Data),
                valorAgrupamento: item.Nome
            });
            
            return acc;
        }, {} as Record<string, ValorBaseDto[]>);

        // Create data structure for ENA_Percentual_MLT
        const groupedByTipoPercentual = processedDataArray.reduce((acc, item) => {
            const agrupamento = item.Tipo.toLowerCase();
            if (!acc[agrupamento]) {
                acc[agrupamento] = [];
            }
            
            acc[agrupamento].push({
                valor: parseFloat(item.ENA_Percentual_MLT.replace(',', '.')) || 0,
                dataReferente: this.convertBrazilianDateToDate(item.Data),
                valorAgrupamento: item.Nome
            });
            
            return acc;
        }, {} as Record<string, ValorBaseDto[]>);

        // Create the data arrays for both maps
        const dataArrayMWmes: MapaContentDto[] = Object.keys(groupedByTipoMWmes).map(agrupamento => ({
            agrupamento,
            valoresMapa: groupedByTipoMWmes[agrupamento]
        }));

        const dataArrayPercentual: MapaContentDto[] = Object.keys(groupedByTipoPercentual).map(agrupamento => ({
            agrupamento,
            valoresMapa: groupedByTipoPercentual[agrupamento]
        }));
        // Create base map properties
        const baseMapProperties = {
            dataRodada: this.convertBrazilianDateToDate(previsao.dataPrevisao),
            dataFinal: dataFinal ?? this.convertBrazilianDateToDate(previsao.dataPrevisao),
            mapName: undefined,
            mapType: MapTypeEnum.ENA,
            idType: resultado.id.toString(),
            modelo: previsao.modelo as ModeloEnum,
            priority: 'normal',
            grupo: 'pluvia',
            rodada: previsao.rodada,
            viez: previsao.vies === 'original',
            membro: previsao.membro || '0',
            color: '#0066cc',
            propagationBase: 'VNA', 
            generationProcess: 'SMAP',
            relatedMaps: [],
            graphType: 'line'
        };

        // Create first map for ENA_MWmes
        const mapMWmes: CreateMapDto = {
            ...baseMapProperties,
            measuringUnit: 'MWm',
            data: dataArrayMWmes
        };

        // Create second map for ENA_Percentual_MLT
        const mapPercentual: CreateMapDto = {
            ...baseMapProperties,
            measuringUnit: '%MLT',
            data: dataArrayPercentual
        };

        return [mapMWmes, mapPercentual];
    }

    /**
     * Convert Brazilian date format (dd/mm/yyyy) to Date object
     * @param dateStr Date string in Brazilian format
     * @returns Date object
     */
    private convertBrazilianDateToDate(dateStr: string): Date {
        try {
            // Check if the date is in dd/mm/yyyy format
            const datePattern = /^(\d{2})\/(\d{2})\/(\d{4})$/;
            const match = dateStr.match(datePattern);
            
            if (match) {
                const [, day, month, year] = match;
                // Create date in mm/dd/yyyy format for JavaScript Date constructor
                return new Date(`${month}/${day}/${year}`);
            } else {
                // Try to parse as-is if not in expected format
                return new Date(dateStr);
            }
        } catch (error) {
            this.logger.warn(`Error converting date ${dateStr}:`, error);
            // Return current date as fallback
            return new Date();
        }
    }

    /**
     * Convert Brazilian date format (dd/mm/yyyy) to ISO date string
     * @param dateStr Date string in Brazilian format
     * @returns ISO date string
     */
    private convertBrazilianDateToISO(dateStr: string): string {
        return this.convertBrazilianDateToDate(dateStr).toISOString();
    }
}