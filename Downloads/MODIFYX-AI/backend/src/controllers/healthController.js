import { isCloudinaryConfigured } from '../config/cloudinary.js';
import { getDatabaseStatus } from '../config/database.js';
import { env } from '../config/env.js';
import { getAiProviderStatus } from '../services/aiProviderService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getHealth = asyncHandler(async (_req, res) => {
  const database = await getDatabaseStatus();
  const aiStatus = getAiProviderStatus();

  const isHealthy = database.connected;
  const statusCode = isHealthy ? 200 : 503;

  res.status(statusCode).json({
    success: isHealthy,
    status: isHealthy ? 'ok' : 'degraded',
    service: 'modifyx-ai-backend',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    database,
    integrations: {
      cloudinaryConfigured: isCloudinaryConfigured(),
      aiProviderConfigured: aiStatus.configured,
      aiProvider: aiStatus.activeProvider,
    },
  });
});
