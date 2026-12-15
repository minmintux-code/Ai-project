import { Readable } from 'node:stream';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export function assertCloudinaryConfigured() {
  if (!isCloudinaryConfigured()) {
    throw new AppError(
      'Cloudinary image storage is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.',
      503,
      'CLOUDINARY_NOT_CONFIGURED'
    );
  }
}

export function uploadImageBuffer({ buffer, folder, publicId, tags = [] }) {
  assertCloudinaryConfigured();

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        resource_type: 'image',
        overwrite: true,
        unique_filename: false,
        tags,
      },
      (error, result) => {
        if (error) {
          return reject(
            new AppError(
              `Cloudinary upload failed: ${error.message}`,
              502,
              'CLOUDINARY_UPLOAD_FAILED'
            )
          );
        }
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width ?? null,
          height: result.height ?? null,
          format: result.format ?? null,
          bytes: result.bytes ?? null,
          uploadedAt: new Date(),
        });
      }
    );

    Readable.from(buffer).pipe(uploadStream);
  });
}

export async function deleteCloudinaryAsset(publicId) {
  if (!publicId || !isCloudinaryConfigured()) {
    return { skipped: true };
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
    return { skipped: false, result };
  } catch (error) {
    if (env.nodeEnv !== 'test') {
      console.warn(`[cloudinary] Failed to delete asset "${publicId}": ${error.message}`);
    }
    return { skipped: false, error: error.message };
  }
}
