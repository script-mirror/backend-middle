import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from './entities/event.entity';
import { CreateEventDto } from './dto/create-event.dto';

@Injectable()
export class EventTrackingService {
  private readonly logger = new Logger(EventTrackingService.name);

  constructor(
    @InjectRepository(Event, 'eventConnection')
    private eventRepository: Repository<Event>,
  ) {}

  async create(createEventDto: CreateEventDto, ip?: string, userAgent?: string): Promise<Event> {
    const event = this.eventRepository.create({
      ...createEventDto,
      ip,
      userAgent,
      processingStatus: 'PENDING',
    });

    this.logger.debug(`Creating new event: ${event.eventType}`);
    const savedEvent = await this.eventRepository.save(event);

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