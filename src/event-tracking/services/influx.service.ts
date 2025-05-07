import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Point } from '@influxdata/influxdb-client';
import { InfluxDB } from '@influxdata/influxdb-client';
import { CreateEventDto } from '../dto/create-event.dto';

@Injectable()
export class InfluxService {
  private readonly client: InfluxDB;
  private readonly logger = new Logger(InfluxService.name);
  private readonly org: string;
  private readonly bucket: string;

  constructor(private configService: ConfigService) {
    const url = this.configService.get('INFLUXDB_URL', 'http://localhost:8086');
    const token = this.configService.get('INFLUXDB_TOKEN');
    this.org = this.configService.get('INFLUXDB_ORG', 'raizen');
    this.bucket = this.configService.get('INFLUXDB_BUCKET', 'events');

    this.client = new InfluxDB({ url, token });
  }

  async writeEvent(event: CreateEventDto): Promise<void> {
    const writeApi = this.client.getWriteApi(this.org, this.bucket);
    
    const point = new Point('event')
      .tag('eventType', event.eventType)
      .tag('systemOrigin', event.systemOrigin)
      .stringField('userId', event.userId || '')
      .stringField('sessionId', event.sessionId || '')
      .stringField('correlationId', event.correlationId || '');

    if (event.payload) {
      Object.entries(event.payload).forEach(([key, value]) => {
        if (typeof value === 'number') {
          point.floatField(key, value);
        } else {
          point.stringField(key, String(value));
        }
      });
    }

    if (event.value !== undefined) {
      point.floatField('value', event.value);
    }

    try {
      writeApi.writePoint(point);
      await writeApi.close();
      this.logger.debug(`Event written to InfluxDB: ${event.eventType}`);
    } catch (error) {
      this.logger.error(`Failed to write event to InfluxDB: ${error.message}`);
      throw error;
    }
  }
}