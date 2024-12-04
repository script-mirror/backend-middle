import { PartialType } from '@nestjs/swagger';
import { CreateMapDataImporterDto } from './create-map-data-importer.dto';

export class UpdateMapDataImporterDto extends PartialType(
  CreateMapDataImporterDto,
) {}
