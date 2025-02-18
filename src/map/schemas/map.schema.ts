import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ _id: false })
class ValorBase {
  @Prop({ required: true })
  valor: number;

  @Prop({ required: true })
  dataReferente: Date;
}
const ValorBaseSchema = SchemaFactory.createForClass(ValorBase);

@Schema({ _id: false })
class Agrupamento {
  @Prop({ required: true })
  valorAgrupamento: string;

  @Prop({ required: true })
  tipo: string;
}
const AgrupamentoSchema = SchemaFactory.createForClass(Agrupamento);

@Schema({ _id: false })
class MapaContent {
  @Prop({ type: [ValorBaseSchema], required: true })
  valoresMapa: ValorBase[];

  @Prop({ type: AgrupamentoSchema, required: true })
  agrupamento: Agrupamento;
}
const MapaContentSchema = SchemaFactory.createForClass(MapaContent);

@Schema({ _id: false })
class DataContent {
  @Prop({ required: true })
  measuringUnit: string;

  @Prop({ type: [MapaContentSchema], required: true })
  dataContent: MapaContent[];
}
const DataContentSchema = SchemaFactory.createForClass(DataContent);

@Schema()
export class Map extends Document {
  @Prop({ required: true })
  dataRodada: Date;

  @Prop({ required: true })
  dataFinal: Date;

  @Prop({ required: true })
  mapName: string;

  @Prop({ required: true, enum: ['chuva', 'vazao', 'ENA'] })
  mapType: string;

  @Prop({ required: true })
  modelo: string;

  @Prop({ required: true })
  grupo: string;

  @Prop({ required: true })
  rodada: string;

  @Prop({ required: true })
  viez: boolean;

  @Prop({ required: true })
  membro: string;

  @Prop()
  color: string;

  @Prop({ type: [DataContentSchema], required: true })
  data: DataContent[];
}

export const MapSchema = SchemaFactory.createForClass(Map);

export type MapDocument = Map & Document;