import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envFilePath = path.resolve(__dirname, '../../.env');

dotenv.config({ path: envFilePath });

function parsePositiveInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseCorsOrigins(rawOrigin) {
  if (!rawOrigin || rawOrigin.trim() === '') {
    return ['http://localhost:5173'];
  }
  if (rawOrigin.trim() === '*') {
    return '*';
  }
  return rawOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: parsePositiveInt(process.env.PORT, 5000),
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN),
  mongodbUri: (process.env.MONGODB_URI || '').trim(),
  jwt: {
    secret: (process.env.JWT_SECRET || '').trim(),
    expiresIn: (process.env.JWT_EXPIRES_IN || '7d').trim(),
  },
  bcryptSaltRounds: Math.min(Math.max(parsePositiveInt(process.env.BCRYPT_SALT_ROUNDS, 12), 4), 15),
  cloudinary: {
    cloudName: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
    apiKey: (process.env.CLOUDINARY_API_KEY || '').trim(),
    apiSecret: (process.env.CLOUDINARY_API_SECRET || '').trim(),
    baseFolder: (process.env.CLOUDINARY_BASE_FOLDER || 'modifyx-ai').trim(),
  },
  uploads: {
    maxImageSizeMb: parsePositiveInt(process.env.MAX_IMAGE_SIZE_MB, 10),
    get maxImageSizeBytes() {
      return this.maxImageSizeMb * 1024 * 1024;
    },
  },
  ai: {
    provider: (process.env.AI_IMAGE_PROVIDER || '').trim().toLowerCase(),
    apiKey: (process.env.AI_PROVIDER_API_KEY || '').trim(),
    model: (process.env.AI_PROVIDER_MODEL || '').trim(),
    baseUrl: (process.env.AI_PROVIDER_BASE_URL || '').trim(),
    timeoutMs: parsePositiveInt(process.env.AI_REQUEST_TIMEOUT_MS, 60000),
  },
};

export function getConfigWarnings() {
  const warnings = [];
  if (!env.mongodbUri) warnings.push('MONGODB_URI is not set.');
  if (!env.jwt.secret) warnings.push('JWT_SECRET is not set.');
  if (!env.cloudinary.cloudName || !env.cloudinary.apiKey || !env.cloudinary.apiSecret) {
    warnings.push('Cloudinary credentials are incomplete; image uploads will return 503 until configured.');
  }
  if (!env.ai.provider || !env.ai.apiKey) {
    warnings.push('AI image provider credentials are not set; AI generation will return 503 until configured.');
  }
  return warnings;
}
