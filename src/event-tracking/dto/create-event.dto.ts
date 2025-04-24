import { IsNotEmpty, IsString, IsObject, IsOptional, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateEventDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ description: 'Type of the event' })
  eventType: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ description: 'System that originated the event' })
  systemOrigin: string;

  @IsOptional()
  @IsObject()
  @ApiProperty({ description: 'Event payload data' })
  payload?: Record<string, any>;

  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional({ description: 'Arbitrary value associated with event' })
  value?: number;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: 'User ID associated with the event' })
  userId?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: 'Session ID associated with the event' })
  sessionId?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: 'Correlation ID for tracking related events' })
  correlationId?: string;

  @IsOptional()
  @IsObject()
  @ApiPropertyOptional({ description: 'Additional metadata for the event' })
  metadata?: Record<string, any>;
}