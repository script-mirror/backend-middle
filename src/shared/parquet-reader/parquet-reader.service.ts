import { Injectable } from '@nestjs/common';
import * as duckdb from 'duckdb';
import * as fs from 'node:fs';
import { Multer } from 'multer';

class datapoint {
  datetime: string;
  submercado: string;
  valor: number;
}

@Injectable()
export class ParquetReaderService {
  filepath: string;

  setFilepath(file: Multer.file) {
    this.filepath = this.bufferToTmpFile(file);
  }
  async readCustomMetadata() {
    const result = await this.executeDuckDBQuery(
      `SELECT * FROM parquet_kv_metadata('${this.filepath}')`,
    );
    return (result as Array<any>).map((item) => ({
      key: item.key.toString(),
      value: item.value.toString(),
    }));
  }

  readMetadata() {
    return this.executeDuckDBQuery(
      `SELECT * FROM parquet_metadata('${this.filepath}')`,
    );
  }

  readData() {
    return this.executeDuckDBQuery(
      `SELECT * FROM read_parquet('${this.filepath}')`,
    ) as Promise<Array<datapoint>>;
  }

  private executeDuckDBQuery(query: string): Promise<Array<any>> {
    const db = new duckdb.Database(':memory:');
    const connection = db.connect();

    return new Promise((resolve, reject) => {
      connection.all(query, (err, rows) => {
        if (err) {
          console.error('Error executing query:', err);
          reject(err);
        } else {
          resolve(rows);
        }
        connection.close();
      });
    });
  }

  private bufferToTmpFile(file: Multer.file): string {
    const path =
      '/tmp/' + Math.random().toString().slice(2, 7) + '_' + file.originalname;
    console.log(path);
    fs.writeFileSync(path, file.buffer);
    return path;
  }
}
