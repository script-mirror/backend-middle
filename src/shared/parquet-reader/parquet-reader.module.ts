import { Module } from '@nestjs/common';
import { ParquetReaderService } from './parquet-reader.service';

@Module({
  providers: [ParquetReaderService]
})
export class ParquetReaderModule {}
