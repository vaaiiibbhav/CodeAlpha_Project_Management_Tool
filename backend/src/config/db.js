import mongoose from 'mongoose';
import { setMemoryMode } from '../store/dbMode.js';

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/taskflow_db';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    setMemoryMode(false);
    return conn;
  } catch (error) {
    console.warn(`\n⚠️  Local MongoDB not reachable (${error.message}).`);
    console.log(`⚡ Activating High-Performance Zero-Config In-Memory Database Engine...`);
    setMemoryMode(true);
    console.log(`✅ In-Memory Database Engine is LIVE and fully functional!\n`);
    return null;
  }
};
