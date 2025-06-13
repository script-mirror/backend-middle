import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

// Esquema para os resultados dentro de uma previsão
export class ResultadoModel {
  @Prop({ required: true })
  id: number;

  @Prop()
  nome: string;
  
  @Prop({ 
    type: {
      zipFile: String,
      extractedFiles: [{
        fileName: String,
        s3Key: String,
        dataProcessamento: { type: Date, default: null }
      }]
    }, 
    default: null 
  })
  s3Location?: {
    zipFile: string;
    extractedFiles: {
      fileName: string;
      s3Key: string;
      dataProcessamento?: Date;
    }[];
  };
}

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

  @Prop({ type: [{ type: MongooseSchema.Types.Mixed }] })
  resultados: ResultadoModel[];
}

export const PrevisaoSchema = SchemaFactory.createForClass(Previsao);