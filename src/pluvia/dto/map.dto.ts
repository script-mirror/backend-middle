import { CreateMapDto } from "src/map/dto/create-map.dto";

export interface ProcessedEnaResult {
  processedFiles: number;
  maps: CreateMapDto[];
  errors: string[];
}