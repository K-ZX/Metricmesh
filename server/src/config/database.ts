import mongoose from 'mongoose';

export async function connectDatabase(): Promise<void> {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/metricsmesh';

  mongoose.connection.on('connected', () => console.log('[DB] Connected to MongoDB'));
  mongoose.connection.on('error', (err) => console.error('[DB] Error:', err));
  mongoose.connection.on('disconnected', () => console.log('[DB] Disconnected'));

  await mongoose.connect(uri);
}

export async function createTimeSeriesCollection(): Promise<void> {
  const db = mongoose.connection.db;
  if (!db) return;

  try {
    await db.createCollection('events', {
      timeseries: {
        timeField: 'timestamp',
        metaField: 'metadata',
        granularity: 'minutes',
      },
      expireAfterSeconds: 90 * 24 * 60 * 60, // 90 days
    });
    console.log('[DB] Created time-series collection: events');
  } catch (err: unknown) {
    // Code 48 = NamespaceExists — collection already exists, safe to ignore
    if (typeof err === 'object' && err !== null && 'code' in err && (err as { code: number }).code === 48) {
      console.log('[DB] Time-series collection already exists: events');
    } else {
      throw err;
    }
  }
}
