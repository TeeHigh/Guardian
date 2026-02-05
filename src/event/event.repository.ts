// event.repository.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Event, EventDocument } from './event.schema';

@Injectable()
export class EventRepository {
  constructor(
    @InjectModel(Event.name)
    private readonly eventModel: Model<EventDocument>,
  ) {}

  async createEvent(
    monitorId: string,
    fromStatus: 'UP' | 'DOWN' | 'UNKNOWN',
    toStatus: 'UP' | 'DOWN',
  ): Promise<void> {
    await this.eventModel.create({
      monitorId,
      fromStatus,
      toStatus,
      timestamp: new Date(),
    });
  }
}