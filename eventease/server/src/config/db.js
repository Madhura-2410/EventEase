import mongoose from 'mongoose';

let memoryServer;

export const connectDB = async () => {
  let uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eventease';

  if (process.env.USE_MEMORY_DB === 'true' || process.env.NODE_ENV === 'development') {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
      console.log('MongoDB connected');
      return;
    } catch {
      console.log('Local MongoDB unavailable — starting in-memory database...');
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      uri = memoryServer.getUri('eventease');
    }
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log('MongoDB connected');
};
