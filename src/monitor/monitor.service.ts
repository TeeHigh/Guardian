import { Injectable } from '@nestjs/common';
import { MonitorRepository } from './monitor.repository';
import { HttpService } from '@nestjs/axios';
import { EventRepository } from '../event/event.repository';

@Injectable()
export class MonitorService {
  constructor(
    private readonly monitorRepo: MonitorRepository,
    private readonly eventRepo: EventRepository,
    private readonly httpService: HttpService,
  ) {}

  // 1. Claim one eligible monitor (using existing repo method)
  // 2. Ping the URL
  // 3. Detect if state changed
  // 4. Update status (always update lastCheckedAt)
  // 5. If state changed, record event (TODO: next step)
  // 6. Always release claim (even on error)

  async runSingleCheck(instanceId: string): Promise<void> {
    
    const monitor = await this.monitorRepo.claimOneEligible(
      instanceId,
      60_000,  // check every 1 minute
      120_000, // claim expires after 2 minutes
    );

    if (!monitor) {
      return;
    }

    try {
      const newStatus = await this.pingUrl(monitor.url);

      const oldStatus = monitor.lastStatus;
      const hasChanged = oldStatus !== newStatus;

      await this.monitorRepo.updateStatus(monitor._id.toString(), newStatus);

      const isFirstCheck = !oldStatus || oldStatus === 'UNKNOWN';

      if (hasChanged || isFirstCheck) {
      await this.eventRepo.createEvent(
        monitor._id.toString(),
        oldStatus || 'UNKNOWN', // Use 'UNKNOWN' if null
        newStatus,
      );
      
      if (hasChanged) {
        console.log(`🚨 ${monitor.url}: ${oldStatus} → ${newStatus}`);
      } else {
        console.log(`📍 ${monitor.url}: First check → ${newStatus}`);
      }
    }

    } catch (error) {
      console.error(`Error checking ${monitor.url}:`, error.message);
      // Consider: should we mark as DOWN on error?
    } finally {
      await this.monitorRepo.releaseClaim(monitor._id.toString());
    }
  }

  private async pingUrl(url: string): Promise<'UP' | 'DOWN'> {
    try {
      const response = await this.httpService.axiosRef.get(url, {
        timeout: 5000,
        validateStatus: (status) => status < 500,
      });
      
      return response.status >= 200 && response.status < 300 ? 'UP' : 'DOWN';
    } catch (error) {
      return 'DOWN';
    }
  }
}