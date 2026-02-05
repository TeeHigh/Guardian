import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getModelToken } from '@nestjs/mongoose';
import { Monitor } from '../monitor/monitor.schema';
import { Model } from 'mongoose';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  const monitorModel = app.get<Model<Monitor>>(getModelToken(Monitor.name));

  // Clear existing data (optional)
  await monitorModel.deleteMany({});

  // Insert test monitors
  await monitorModel.insertMany([
    {
      url: 'https://google.com',
      lastStatus: null,
      lastCheckedAt: null,
      claimed: false,
      claimedAt: null,
      claimedBy: null,
    },
    {
      url: 'https://github.com',
      lastStatus: null,
      lastCheckedAt: null,
      claimed: false,
      claimedAt: null,
      claimedBy: null,
    },
    {
      url: 'https://this-will-fail.invalid',
      lastStatus: null,
      lastCheckedAt: null,
      claimed: false,
      claimedAt: null,
      claimedBy: null,
    },
    {
      url: 'http://localhost:3001/health',
      lastStatus: null,
      lastCheckedAt: null,
      claimed: false,
      claimedAt: null,
      claimedBy: null,
    },
  ]);

  console.log('Seed data inserted!');
  
  await app.close();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});