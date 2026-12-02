import mongoose from 'mongoose';
import config from './index.js';

async function connectDatabase() {
  mongoose.set('strictQuery', true);

  await mongoose.connect(config.mongoUri, {
    serverSelectionTimeoutMS: 10000
  });

  console.log(`MongoDB conectado: ${mongoose.connection.host}/${mongoose.connection.name}`);
  return mongoose.connection;
}

export { connectDatabase };
