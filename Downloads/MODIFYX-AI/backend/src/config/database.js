import mongoose from 'mongoose';
import { env } from './env.js';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersAttached = false;

function attachConnectionListeners() {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on('error', (err) => {
    console.error(`[database] MongoDB error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    if (env.nodeEnv !== 'test') {
      console.warn('[database] MongoDB disconnected');
    }
  });
}

export async function connectDatabase(uriOverride = null, options = {}) {
  const uri = (uriOverride ?? env.mongodbUri ?? '').trim();
  const { required = false, serverSelectionTimeoutMS = 5000 } = options;

  if (!uri) {
    const reason = 'MONGODB_URI is not configured';
    if (required) {
      throw new Error(reason);
    }
    return { connected: false, reason };
  }

  mongoose.set('strictQuery', true);
  attachConnectionListeners();

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS,
      autoIndex: !env.isProduction,
    });
    return {
      connected: true,
      host: mongoose.connection.host,
      name: mongoose.connection.name,
    };
  } catch (error) {
    if (required) {
      throw error;
    }
    return {
      connected: false,
      reason: error.message,
    };
  }
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export async function getDatabaseStatus() {
  const readyState = mongoose.connection.readyState;
  const state = READY_STATE_LABELS[readyState] || 'unknown';

  if (readyState !== 1 || !mongoose.connection.db) {
    return {
      connected: false,
      readyState,
      state,
      dbName: mongoose.connection.name || null,
      host: mongoose.connection.host || null,
      pingMs: null,
    };
  }

  const startedAt = Date.now();
  try {
    await mongoose.connection.db.admin().ping();
    return {
      connected: true,
      readyState,
      state,
      dbName: mongoose.connection.name,
      host: mongoose.connection.host,
      pingMs: Date.now() - startedAt,
    };
  } catch (error) {
    return {
      connected: false,
      readyState,
      state: 'error',
      dbName: mongoose.connection.name || null,
      host: mongoose.connection.host || null,
      pingMs: null,
      error: error.message,
    };
  }
}
