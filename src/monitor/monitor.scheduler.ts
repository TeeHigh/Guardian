// monitor.scheduler.ts
import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { MonitorService } from './monitor.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class MonitorScheduler {
  private readonly instanceId = uuidv4(); 

  constructor(private readonly monitorService: MonitorService) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async checkMonitors() {
    console.log(`[${this.instanceId}] Running check...`);
    
    await this.monitorService.runSingleCheck(this.instanceId);
  }
}