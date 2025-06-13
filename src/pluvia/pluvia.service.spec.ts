import { Test, TestingModule } from '@nestjs/testing';
import { PluviaService } from './pluvia.service';

describe('PluviaService', () => {
  let service: PluviaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PluviaService],
    }).compile();

    service = module.get<PluviaService>(PluviaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
