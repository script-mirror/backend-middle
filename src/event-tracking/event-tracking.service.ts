import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from './entities/event.entity';
import { CreateEventDto } from './dto/create-event.dto';
import { InfluxService } from './services/influx.service';

@Injectable()
export class EventTrackingService {
  private readonly logger = new Logger(EventTrackingService.name);

  constructor(
    @InjectRepository(Event, 'eventConnection')
    private eventRepository: Repository<Event>,
    private influxService: InfluxService,
  ) {}

  async create(createEventDto: CreateEventDto, ip?: string, userAgent?: string): Promise<Event> {
    const event = this.eventRepository.create({
      ...createEventDto,
      ip,
      userAgent,
      processingStatus: 'PENDING',
    });

    // Store in MySQL
    this.logger.debug(`Creating new event in MySQL: ${event.eventType}`);
    const savedEvent = await this.eventRepository.save(event);

    // Store in InfluxDB
    try {
      await this.influxService.writeEvent(createEventDto);
    } catch (error) {
      this.logger.error(`Failed to write event to InfluxDB: ${error.message}`);
      // Don't throw the error as MySQL is our primary storage
    }

    return savedEvent;
  }

  async findAll(): Promise<Event[]> {
    return this.eventRepository.find({
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: string): Promise<Event> {
    return this.eventRepository.findOneBy({ id });
  }

  async findByEventType(eventType: string): Promise<Event[]> {
    return this.eventRepository.find({
      where: { eventType },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findByCorrelationId(correlationId: string): Promise<Event[]> {
    return this.eventRepository.find({
      where: { correlationId },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async updateProcessingStatus(id: string, status: string): Promise<Event> {
    await this.eventRepository.update(id, { processingStatus: status });
    return this.findOne(id);
  }
}