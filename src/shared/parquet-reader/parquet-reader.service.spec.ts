import { Test, TestingModule } from '@nestjs/testing';
import { ParquetReaderService } from './parquet-reader.service';

describe('ParquetReaderService', () => {
  let service: ParquetReaderService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ParquetReaderService],
    }).compile();

    service = module.get<ParquetReaderService>(ParquetReaderService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
