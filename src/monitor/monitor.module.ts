// monitor.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HttpModule } from '@nestjs/axios';
import { Monitor, MonitorSchema } from './monitor.schema';
import { Event, EventSchema } from '../event/event.schema';
import { MonitorRepository } from './monitor.repository';
import { EventRepository } from '../event/event.repository';
import { MonitorService } from './monitor.service';
import { ScheduleModule } from '@nestjs/schedule';
import { MonitorScheduler } from './monitor.scheduler';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    MongooseModule.forFeature([
      { name: Monitor.name, schema: MonitorSchema },
      { name: Event.name, schema: EventSchema },
    ]),
    HttpModule,
  ],
  providers: [
    MonitorService,
    MonitorRepository,
    EventRepository,
    MonitorScheduler,
  ],
  exports: [MonitorService],
})
export class MonitorModule {}
