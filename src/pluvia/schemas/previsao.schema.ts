import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

// Schema for extracted files
@Schema({ _id: false })
export class ExtractedFile {
  @Prop({ required: true })
  fileName: string;

  @Prop({ required: true })
  s3Key: string;

  @Prop({ type: Date, default: null })
  dataProcessamento?: Date;
}

const ExtractedFileSchema = SchemaFactory.createForClass(ExtractedFile);

// Schema for S3 location
@Schema({ _id: false })
export class S3Location {
  @Prop()
  zipFile?: string;

  @Prop({ type: [ExtractedFileSchema], default: [] })
  extractedFiles: ExtractedFile[];
}

const S3LocationSchema = SchemaFactory.createForClass(S3Location);

// Schema for the resultado model
@Schema({ _id: false })
export class ResultadoModel {
  @Prop({ required: true })
  id: number;

  @Prop()
  nome: string;
  
  @Prop({ type: S3LocationSchema, default: null })
  s3Location?: S3Location;
}

const ResultadoModelSchema = SchemaFactory.createForClass(ResultadoModel);

// Documento principal para previsões
@Schema({ timestamps: true })
export class Previsao extends Document {
  @Prop({ required: true, unique: true })
  id: number;

  @Prop()
  dataPrevisao: string;

  @Prop()
  mapa: string;

  @Prop()
  modelo: string;

  @Prop()
  modo: string;

  @Prop()
  ano: number;

  @Prop()
  nome: string;

  @Prop()
  vies: string;

  @Prop()
  rodada: string;

  @Prop()
  membro: string;

  @Prop({ type: [ResultadoModelSchema], default: [] })
  resultados: ResultadoModel[];
}

export const PrevisaoSchema = SchemaFactory.createForClass(Previsao);