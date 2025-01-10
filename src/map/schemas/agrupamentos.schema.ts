import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Expose, Type } from 'class-transformer';
import { Document } from 'mongoose';

@Schema()
export class ValoresItem extends Document {
  @Prop()
  valor: number;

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
export class Agrupamentos extends Document {
  
  @Prop({ type: [ValoresItemSchema], default: [] })
  bacias: ValoresItem[];

  @Prop()
  measuringUnit: string;

  @Prop({ type: AgrupamentoTypeSchema, required: true })
  agrupamento: AgrupamentoType;
}

export const AgrupamentosSchema = SchemaFactory.createForClass(Agrupamentos);
