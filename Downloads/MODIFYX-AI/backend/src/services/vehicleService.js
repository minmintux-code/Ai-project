import { ALL_VEHICLE_ANGLES, PRIMARY_ANGLES } from '../constants/vehicleAngles.js';
import { ModificationProject } from '../models/ModificationProject.js';
import { Vehicle } from '../models/Vehicle.js';
import { AppError } from '../utils/AppError.js';
import { deleteCloudinaryAsset } from './cloudinaryService.js';

const UPDATABLE_VEHICLE_FIELDS = [
  'nickname',
  'make',
  'model',
  'variant',
  'year',
  'registrationNumber',
  'vehicleCategory',
  'rcRegisteredColor',
  'stockGroundClearanceMm',
];

function extractVehicleFields(payload = {}) {
  const extracted = {};
  for (const field of UPDATABLE_VEHICLE_FIELDS) {
    if (payload[field] !== undefined) {
      extracted[field] = payload[field];
    }
  }
  return extracted;
}

export async function assertVehicleOwnership(vehicleId, userId) {
  const vehicle = await Vehicle.findById(vehicleId);
  if (!vehicle) {
    throw new AppError('Vehicle not found', 404, 'VEHICLE_NOT_FOUND');
  }
  if (vehicle.owner.toString() !== userId.toString()) {
    throw new AppError(
      'You do not have permission to access or modify this vehicle',
      403,
      'FORBIDDEN_VEHICLE_ACCESS'
    );
  }
  return vehicle;
}

export async function createVehicle(userId, payload) {
  const safePayload = extractVehicleFields(payload);
  const vehicle = await Vehicle.create({
    ...safePayload,
    owner: userId,
  });
  return vehicle;
}

export async function listUserVehicles(userId, { category, page = 1, limit = 20 } = {}) {
  const filter = { owner: userId };
  if (category) {
    filter.vehicleCategory = category;
  }

  const parsedPage = Math.max(Number.parseInt(page, 10) || 1, 1);
  const parsedLimit = Math.min(Math.max(Number.parseInt(limit, 10) || 20, 1), 100);
  const skip = (parsedPage - 1) * parsedLimit;

  const [vehicles, total] = await Promise.all([
    Vehicle.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parsedLimit),
    Vehicle.countDocuments(filter),
  ]);

  return {
    vehicles,
    pagination: {
      page: parsedPage,
      limit: parsedLimit,
      total,
      pages: Math.ceil(total / parsedLimit) || 1,
    },
  };
}

export async function getUserVehicleById(vehicleId, userId) {
  return assertVehicleOwnership(vehicleId, userId);
}

export async function updateUserVehicle(vehicleId, userId, payload) {
  const vehicle = await assertVehicleOwnership(vehicleId, userId);
  const updates = extractVehicleFields(payload);

  if (Object.keys(updates).length === 0) {
    throw new AppError('No valid vehicle fields provided for update', 400, 'EMPTY_UPDATE');
  }

  Object.assign(vehicle, updates);
  await vehicle.save();
  return vehicle;
}

export async function deleteUserVehicle(vehicleId, userId) {
  const vehicle = await assertVehicleOwnership(vehicleId, userId);

  const assetIdsToDelete = [];
  for (const angle of ALL_VEHICLE_ANGLES) {
    const photo = PRIMARY_ANGLES.includes(angle)
      ? vehicle.originalPhotos?.[angle]
      : vehicle.originalPhotos?.angles45?.[angle];
    if (photo?.publicId) {
      assetIdsToDelete.push(photo.publicId);
    }
  }

  const projects = await ModificationProject.find({ vehicle: vehicle._id, owner: userId });
  for (const project of projects) {
    for (const modPhoto of project.modifiedPhotos || []) {
      if (modPhoto?.publicId) {
        assetIdsToDelete.push(modPhoto.publicId);
      }
    }
  }

  await Promise.all([
    ModificationProject.deleteMany({ vehicle: vehicle._id, owner: userId }),
    vehicle.deleteOne(),
    ...assetIdsToDelete.map((publicId) => deleteCloudinaryAsset(publicId)),
  ]);

  return { deletedVehicleId: vehicle._id.toString(), deletedProjectsCount: projects.length };
}
