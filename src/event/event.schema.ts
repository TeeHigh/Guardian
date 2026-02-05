// event.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Event {
  @Prop({ type: Types.ObjectId, ref: 'Monitor', required: true })
  monitorId: Types.ObjectId;

  @Prop({ required: true, enum: ['UP', 'DOWN', 'UNKNOWN'] })
  fromStatus: 'UP' | 'DOWN' | 'UNKNOWN';

  @Prop({ required: true, enum: ['UP', 'DOWN'] })
  toStatus: 'UP' | 'DOWN';

  @Prop({ required: true })
  timestamp: Date;
}

export type EventDocument = Event & Document;
export const EventSchema = SchemaFactory.createForClass(Event);