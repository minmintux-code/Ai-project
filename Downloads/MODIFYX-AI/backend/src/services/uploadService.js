import { env } from '../config/env.js';
import {
  ALL_VEHICLE_ANGLES,
  ANGLE_METADATA,
  PRIMARY_ANGLES,
} from '../constants/vehicleAngles.js';
import { AppError } from '../utils/AppError.js';
import { deleteCloudinaryAsset, uploadImageBuffer } from './cloudinaryService.js';
import { assertVehicleOwnership } from './vehicleService.js';

export function assertValidAngle(angle) {
  if (!ALL_VEHICLE_ANGLES.includes(angle)) {
    throw new AppError(
      `Invalid vehicle angle "${angle}". Allowed angles: ${ALL_VEHICLE_ANGLES.join(', ')}`,
      400,
      'INVALID_VEHICLE_ANGLE'
    );
  }
}

export function getOriginalPhotoByAngle(vehicle, angle) {
  assertValidAngle(angle);
  if (PRIMARY_ANGLES.includes(angle)) {
    return vehicle.originalPhotos?.[angle] || null;
  }
  return vehicle.originalPhotos?.angles45?.[angle] || null;
}

function setOriginalPhotoByAngle(vehicle, angle, asset) {
  if (!vehicle.originalPhotos) {
    vehicle.originalPhotos = {};
  }
  if (PRIMARY_ANGLES.includes(angle)) {
    vehicle.originalPhotos[angle] = asset;
  } else {
    if (!vehicle.originalPhotos.angles45) {
      vehicle.originalPhotos.angles45 = {};
    }
    vehicle.originalPhotos.angles45[angle] = asset;
  }
}

export async function uploadSingleVehicleAngle({
  vehicleId,
  userId,
  angle,
  file,
  uploader = uploadImageBuffer,
}) {
  assertValidAngle(angle);
  const vehicle = await assertVehicleOwnership(vehicleId, userId);

  const folder = `${env.cloudinary.baseFolder}/users/${userId}/vehicles/${vehicleId}/original`;
  const uploadedAsset = await uploader({
    buffer: file.buffer,
    folder,
    publicId: angle,
    tags: ['modifyx', 'original', angle, `vehicle_${vehicleId}`],
  });

  setOriginalPhotoByAngle(vehicle, angle, uploadedAsset);
  vehicle.markModified('originalPhotos');
  await vehicle.save();

  return {
    angle,
    metadata: ANGLE_METADATA[angle],
    photo: uploadedAsset,
    captureSummary: vehicle.captureSummary,
  };
}

export async function uploadBatchVehicleAngles({
  vehicleId,
  userId,
  filesByAngle,
  uploader = uploadImageBuffer,
}) {
  const vehicle = await assertVehicleOwnership(vehicleId, userId);
  const folder = `${env.cloudinary.baseFolder}/users/${userId}/vehicles/${vehicleId}/original`;

  const uploadedAngles = [];
  for (const [angle, files] of Object.entries(filesByAngle || {})) {
    assertValidAngle(angle);
    const file = Array.isArray(files) ? files[0] : files;
    if (!file) continue;

    const uploadedAsset = await uploader({
      buffer: file.buffer,
      folder,
      publicId: angle,
      tags: ['modifyx', 'original', angle, `vehicle_${vehicleId}`],
    });

    setOriginalPhotoByAngle(vehicle, angle, uploadedAsset);
    uploadedAngles.push({ angle, photo: uploadedAsset });
  }

  if (uploadedAngles.length === 0) {
    throw new AppError('No valid vehicle angle images provided', 400, 'NO_FILES_UPLOADED');
  }

  vehicle.markModified('originalPhotos');
  await vehicle.save();

  return {
    uploadedCount: uploadedAngles.length,
    uploadedAngles,
    captureSummary: vehicle.captureSummary,
  };
}

export async function deleteVehicleAngle({
  vehicleId,
  userId,
  angle,
  destroyer = deleteCloudinaryAsset,
}) {
  assertValidAngle(angle);
  const vehicle = await assertVehicleOwnership(vehicleId, userId);
  const existing = getOriginalPhotoByAngle(vehicle, angle);

  if (!existing) {
    throw new AppError(`No original photo uploaded for angle "${angle}"`, 404, 'ANGLE_PHOTO_NOT_FOUND');
  }

  await destroyer(existing.publicId);
  setOriginalPhotoByAngle(vehicle, angle, null);
  vehicle.markModified('originalPhotos');
  await vehicle.save();

  return {
    deletedAngle: angle,
    captureSummary: vehicle.captureSummary,
  };
}
