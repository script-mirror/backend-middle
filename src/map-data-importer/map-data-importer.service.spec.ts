import { Test, TestingModule } from '@nestjs/testing';
import { MapDataImporterService } from './map-data-importer.service';

describe('MapDataImporterService', () => {
  let service: MapDataImporterService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MapDataImporterService],
    }).compile();

    service = module.get<MapDataImporterService>(MapDataImporterService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
