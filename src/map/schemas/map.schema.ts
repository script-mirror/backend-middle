import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Expose, Type } from 'class-transformer';
import { Document } from 'mongoose';

@Schema()
export class ValoresItem extends Document {
  @Prop()
  valor: string;

  @Prop()
  dataReferente: Date;
}

export const ValoresItemSchema = SchemaFactory.createForClass(ValoresItem);

@Schema()
export class AgrupamentoType extends Document {
  @Prop({ required: true })
  valorAgrupamento: string;

  @Prop()
  tipo: string;
}

export const AgrupamentoTypeSchema = SchemaFactory.createForClass(AgrupamentoType);

@Schema()
export class DataItem extends Document {
  
  @Prop({ type: [ValoresItemSchema], default: [] })
  valoresMapa: ValoresItem[];

  @Prop()
  measuringUnit: string;

  @Prop({ type: AgrupamentoTypeSchema, required: true })
  agrupamento: AgrupamentoType;
}

export const DataItemSchema = SchemaFactory.createForClass(DataItem);

@Schema()
export class Map extends Document {

  @Type(() => String)
  @Expose({ name: '_id', toClassOnly: true })
  @Prop()
  id: string;
  
  @Prop({ required: true })
  dataRodada: Date;

  @Prop()
  dataInicial: Date;

  @Prop()
  dataFinal: Date;

  @Prop()
  membro: string;

  @Prop()
  mapName: string;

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
  anoMerge: string;

  @Prop()
  analiseAgrupamento: string;

  @Prop({ type: [DataItemSchema], default: [] })
  data: DataItem[];
}

export const MapSchema = SchemaFactory.createForClass(Map);