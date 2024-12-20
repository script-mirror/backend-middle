import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Datapoint extends Document {
  @Prop({ required: true })
  datetime: Date;

  @Prop()
  submercado: string;

  @Prop()
  valor: number;

  @Prop()
  measuringUnit: string;

  @Prop()
  map_name: string;

  @Prop()
  ree: string;

  @Prop()
  modelo: string;

  @Prop()
  grupo: string;

  @Prop()
  rodada: string;

  @Prop()
  viez: string;

  @Prop()
  ano_merge: string;

  @Prop()
  analise_agrupamento: string;

  @Prop()
  membro: string;
}

export const DatapointSchema = SchemaFactory.createForClass(Datapoint);