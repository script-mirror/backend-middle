import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, Index } from 'typeorm';

@Entity()
export class Event {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  eventType: string;

  @Column()
  @Index()
  systemOrigin: string;

  @Column('json',{ nullable: true })
  payload?: Record<string, any>;

  @Column({ nullable: true })
  value: number;

  @Column({ nullable: true })
  userId: string;

  @Column({ nullable: true })
  sessionId: string;

  @Column({ nullable: true })
  @Index()
  correlationId: string;

  @Column({ nullable: true })
  ip: string;

  @Column({ nullable: true })
  userAgent: string;

  @CreateDateColumn()
  @Index()
  createdAt: Date;

  @Column({ nullable: true })
  processingStatus: string;

  @Column({ nullable: true, type: 'json' })
  metadata: Record<string, any>;
}