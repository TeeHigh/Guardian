import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Monitor, MonitorDocument } from './monitor.schema';

@Injectable()
export class MonitorRepository {
  constructor(
    @InjectModel(Monitor.name)
    private readonly monitorModel: Model<MonitorDocument>,
  ) {}

  async claimOneEligible(
    instanceId: string,
    intervalMs: number,
    claimTimeoutMs: number,
  ): Promise<MonitorDocument | null> {
    const now = new Date();

    const eligibleBefore = new Date(now.getTime() - intervalMs);
    const claimExpiredBefore = new Date(now.getTime() - claimTimeoutMs);

    return this.monitorModel.findOneAndUpdate(
      {
        $and: [
          {
            $or: [
              { claimed: false },
              { claimedAt: { $lt: claimExpiredBefore } }, // reclaim dead jobs
            ],
          },
          {
            $or: [
              { lastCheckedAt: null },
              { lastCheckedAt: { $lt: eligibleBefore } },
            ],
          },
        ],
      },
      {
        $set: {
          claimed: true,
          claimedAt: now,
          claimedBy: instanceId,
        },
      },
      {
        new: true,
      },
    );
  }

  async releaseClaim(monitorId: string) {
    await this.monitorModel.updateOne(
      { _id: monitorId },
      {
        $set: {
          claimed: false,
          claimedAt: null,
          claimedBy: null,
        },
      },
    );
  }

  async updateStatus(
    monitorId: string,
    status: 'UP' | 'DOWN',
  ) {
    await this.monitorModel.updateOne(
      { _id: monitorId },
      {
        $set: {
          lastStatus: status,
          lastCheckedAt: new Date(),
        },
      },
    );
  }
}
