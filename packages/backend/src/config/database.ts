import mongoose from 'mongoose';

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log('[MongoDB] MONGODB_URI not configured, skipping connection');
    return;
  }

  try {
    await mongoose.connect(uri);
    console.log('[MongoDB] Connected');
  } catch (error) {
    console.error('[MongoDB] Connection error:', error);
  }
}
