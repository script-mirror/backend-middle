import { Test, TestingModule } from '@nestjs/testing';
import { MapDataImporterController } from './map-data-importer.controller';
import { MapDataImporterService } from './map-data-importer.service';

describe('MapDataImporterController', () => {
  let controller: MapDataImporterController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MapDataImporterController],
      providers: [MapDataImporterService],
    }).compile();

    controller = module.get<MapDataImporterController>(MapDataImporterController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
