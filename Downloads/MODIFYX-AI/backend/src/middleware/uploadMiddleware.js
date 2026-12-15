import multer from 'multer';
import { env } from '../config/env.js';
import { ALL_VEHICLE_ANGLES } from '../constants/vehicleAngles.js';
import { AppError } from '../utils/AppError.js';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const storage = multer.memoryStorage();

function hasValidMagicBytes(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return { valid: false, detectedType: null };
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { valid: true, detectedType: 'image/jpeg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { valid: true, detectedType: 'image/png' };
  }

  // WEBP: "RIFF".... "WEBP"
  const riff = buffer.subarray(0, 4).toString('ascii');
  const webp = buffer.subarray(8, 12).toString('ascii');
  if (riff === 'RIFF' && webp === 'WEBP') {
    return { valid: true, detectedType: 'image/webp' };
  }

  return { valid: false, detectedType: null };
}

function fileFilter(_req, file, cb) {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(
      new AppError(
        `Unsupported image format "${file.mimetype}". Allowed types: JPEG, PNG, WEBP.`,
        400,
        'UNSUPPORTED_IMAGE_TYPE'
      )
    );
  }
  return cb(null, true);
}

const multerUploader = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.uploads.maxImageSizeBytes,
    files: ALL_VEHICLE_ANGLES.length,
  },
});

export const uploadSingleAngle = multerUploader.single('image');

export const uploadBatchAngles = multerUploader.fields(
  ALL_VEHICLE_ANGLES.map((angle) => ({ name: angle, maxCount: 1 }))
);

export function validateUploadedSignatures(req, _res, next) {
  const filesToCheck = [];

  if (req.file) {
    filesToCheck.push(req.file);
  }

  if (req.files && typeof req.files === 'object') {
    for (const fieldFiles of Object.values(req.files)) {
      if (Array.isArray(fieldFiles)) {
        filesToCheck.push(...fieldFiles);
      }
    }
  }

  if (filesToCheck.length === 0) {
    return next(new AppError('At least one valid vehicle image file is required', 400, 'NO_FILES_UPLOADED'));
  }

  for (const file of filesToCheck) {
    const signature = hasValidMagicBytes(file.buffer);
    if (!signature.valid) {
      return next(
        new AppError(
          `File "${file.originalname}" does not contain a valid JPEG, PNG, or WEBP image signature.`,
          400,
          'INVALID_IMAGE_SIGNATURE'
        )
      );
    }
    file.detectedMimeType = signature.detectedType;
  }

  return next();
}
