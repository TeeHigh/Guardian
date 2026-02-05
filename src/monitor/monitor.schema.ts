import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type MonitorDocument = Monitor & Document;

@Schema({ timestamps: true })
export class Monitor {
  @Prop({ required: true, unique: true })
  url: string;

  @Prop({ type: String, enum: ['UP', 'DOWN', 'UNKNOWN'], default: 'UNKNOWN' })
  lastStatus: 'UP' | 'DOWN' | 'UNKNOWN';

  @Prop({ type: Date, default: null })
  lastCheckedAt: Date | null;

  @Prop({ type: Boolean, default: false })
  claimed: boolean;

  @Prop({ type: Date, default: null })
  claimedAt: Date | null;

  @Prop({ type: String, default: null })
  claimedBy: string | null;

  @Prop({ type: String, default: null })
  currentIncidentId: string | null;
}

export const MonitorSchema = SchemaFactory.createForClass(Monitor);

// Helpful index for job claiming
MonitorSchema.index({ claimed: 1, lastCheckedAt: 1 });
