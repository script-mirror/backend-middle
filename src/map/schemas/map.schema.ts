import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { MapTypeEnum } from '../enums/map-type.enum';

@Schema({ _id: false })
class ValorBase {
  @Prop({ required: true })
  valor: number;

  @Prop({ required: true })
  dataReferente: Date;

  @Prop({ required: true })
  valorAgrupamento: string;
}

const ValorBaseSchema = SchemaFactory.createForClass(ValorBase);

@Schema({ _id: false })
class DataContent {
  @Prop({ type: [ValorBaseSchema], required: true })
  valoresMapa: ValorBase[];

  @Prop({
    required: true,
    enum: ['posto', 'usina', 'subbacia', 'bacia', 'submercado', 'ree'],
  })
  agrupamento: string;
}
const DataContentSchema = SchemaFactory.createForClass(DataContent);

@Schema({ _id: false })
class RelatedMap {
  @Prop({ required: true, enum: Object.values(MapTypeEnum) })
  type: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Map', required: true })
  mapId: MongooseSchema.Types.ObjectId;
}

const RelatedMapSchema = SchemaFactory.createForClass(RelatedMap);

@Schema()
export class Map extends Document {
  @Prop({ required: true })
  dataRodada: Date;

  @Prop({ required: true })
  dataFinal: Date;

  @Prop({ required: false })
  mapName?: string;

  @Prop({ required: false, enum: Object.values(MapTypeEnum) })
  mapType: string;

  @Prop({ required: false })
  idType?: string;

  @Prop({ required: true })
  modelo: string;

  @Prop({ required: false })
  priority: string;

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

  @Prop({ required: true })
  measuringUnit: string;

  @Prop()
  propagationBase: string;

  @Prop()
  generationProcess: string;

  @Prop({ default: Date.now })
  createdAt: Date;

  @Prop({ default: Date.now })
  updatedAt: Date;

  @Prop({ type: [DataContentSchema], required: true })
  data: DataContent[];

  @Prop({ type: [RelatedMapSchema] })
  relatedMaps?: RelatedMap[];

  @Prop({ required: false })
  graphType?: string;
}

export const MapSchema = SchemaFactory.createForClass(Map);

export type MapDocument = Map & Document;

export {
  ValorBaseSchema,
  DataContentSchema,
  DataContent,
  ValorBase,
  RelatedMapSchema,
  RelatedMap,
};
