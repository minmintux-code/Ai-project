import { app } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env, getConfigWarnings } from './config/env.js';

let server;

async function startServer() {
  const warnings = getConfigWarnings();
  for (const warning of warnings) {
    console.warn(`[config] ${warning}`);
  }

  const dbResult = await connectDatabase();
  if (dbResult.connected) {
    console.log(`[database] Connected to MongoDB (${dbResult.host}/${dbResult.name})`);
  } else {
    console.warn(`[database] Initial MongoDB connection unavailable: ${dbResult.reason}`);
  }

  server = app.listen(env.port, () => {
    console.log(`[server] MODIFYX AI backend listening on port ${env.port} (${env.nodeEnv})`);
  });
}

async function shutdown(signal) {
  console.log(`[server] Received ${signal}. Shutting down gracefully...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDatabase();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer().catch((error) => {
  console.error('[server] Fatal startup error:', error);
  process.exit(1);
});
