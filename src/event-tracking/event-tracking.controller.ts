import { Controller, Get, Post, Body, Param, Req, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Request } from 'express';
import { EventTrackingService } from './event-tracking.service';
import { CreateEventDto } from './dto/create-event.dto';
import { Event } from './entities/event.entity';

@ApiTags('Event Tracking')
@Controller('events')
export class EventTrackingController {
  constructor(private readonly eventTrackingService: EventTrackingService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new event' })
  @ApiResponse({ status: 201, description: 'Event created successfully', type: Event })
  async create(@Body() createEventDto: CreateEventDto, @Req() request: Request): Promise<Event> {
    const ip = request.ip;
    const userAgent = request.headers['user-agent'];
    return this.eventTrackingService.create(createEventDto, ip, userAgent);
  }

  @Get()
  @ApiOperation({ summary: 'Get all events or filter by event type' })
  @ApiResponse({ status: 200, description: 'Returns events list', type: [Event] })
  async findAll(@Query('eventType') eventType?: string): Promise<Event[]> {
    if (eventType) {
      return this.eventTrackingService.findByEventType(eventType);
    }
    return this.eventTrackingService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an event by id' })
  @ApiResponse({ status: 200, description: 'Returns an event', type: Event })
  async findOne(@Param('id') id: string): Promise<Event> {
    return this.eventTrackingService.findOne(id);
  }

  @Get('correlation/:correlationId')
  @ApiOperation({ summary: 'Get events by correlation ID' })
  @ApiResponse({ status: 200, description: 'Returns correlated events', type: [Event] })
  async findByCorrelationId(@Param('correlationId') correlationId: string): Promise<Event[]> {
    return this.eventTrackingService.findByCorrelationId(correlationId);
  }
}