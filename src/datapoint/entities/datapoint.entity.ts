import { ApiProperty } from '@nestjs/swagger';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('datapoint')
export class Datapoint {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty()
  id: string;

  @CreateDateColumn({ name: 'created_at' })
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  @ApiProperty()
  updatedAt: Date;

  @Column({ type: 'datetime', nullable: true })
  @ApiProperty({ type: 'string', format: 'date-time' })
  datetime?: Date;

  @Column({ nullable: true })
  @ApiProperty()
  submercado?: string;

  @Column('float', { nullable: true })
  @ApiProperty()
  valor?: number;

  @Column({ nullable: true })
  @ApiProperty()
  measuringUnit?: string;

  @Column({ nullable: true })
  @ApiProperty()
  map_name?: string;

  @Column({ nullable: true })
  @ApiProperty()
  ree?: string;

  @Column({ nullable: true })
  @ApiProperty()
  modelo?: string;

  @Column({ nullable: true })
  @ApiProperty()
  grupo?: string;

  @Column({ nullable: true })
  @ApiProperty()
  rodada?: string;

  @Column({ nullable: true })
  @ApiProperty()
  viez?: string;

  @Column({ nullable: true })
  @ApiProperty()
  ano_merge?: string;

  @Column({ nullable: true })
  @ApiProperty()
  analise_agrupamento?: string;

  @Column({ nullable: true })
  @ApiProperty()
  membro?: string;
}
