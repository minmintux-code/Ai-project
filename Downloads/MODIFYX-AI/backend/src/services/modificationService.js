import {
  MODIFICATION_CATALOG,
  MODIFICATION_DOMAINS,
} from '../constants/modificationSpecs.js';
import { ModificationProject } from '../models/ModificationProject.js';
import { AppError } from '../utils/AppError.js';
import { deleteCloudinaryAsset } from './cloudinaryService.js';
import { evaluateIndianCompliance } from './complianceService.js';
import { assertVehicleOwnership } from './vehicleService.js';

function validateModificationPatch(patch) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
    throw new AppError('Modification payload must be a JSON object', 400, 'INVALID_MODIFICATION_PAYLOAD');
  }

  const unknownKeys = Object.keys(patch).filter((key) => !MODIFICATION_DOMAINS.includes(key));
  if (unknownKeys.length > 0) {
    throw new AppError(
      `Unsupported modification domain(s): ${unknownKeys.join(', ')}`,
      400,
      'UNKNOWN_MODIFICATION_DOMAIN',
      { unknownKeys, allowedDomains: MODIFICATION_DOMAINS }
    );
  }
}

function applyModificationsPatch(project, patch) {
  validateModificationPatch(patch);

  if (!project.modifications) {
    project.modifications = {};
  }

  for (const domain of Object.keys(patch)) {
    const incoming = patch[domain];
    if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
      throw new AppError(
        `Modification domain "${domain}" must be an object`,
        400,
        'INVALID_DOMAIN_PAYLOAD'
      );
    }

    const current = project.modifications[domain]?.toObject
      ? project.modifications[domain].toObject()
      : { ...(project.modifications[domain] || {}) };

    project.modifications[domain] = { ...current, ...incoming };
  }

  project.markModified('modifications');
}

export async function assertProjectOwnership(projectId, userId) {
  const project = await ModificationProject.findById(projectId);
  if (!project) {
    throw new AppError('Customization project not found', 404, 'PROJECT_NOT_FOUND');
  }
  if (project.owner.toString() !== userId.toString()) {
    throw new AppError(
      'You do not have permission to access this customization project',
      403,
      'FORBIDDEN_PROJECT_ACCESS'
    );
  }
  return project;
}

export async function createModificationProject(userId, payload) {
  const { vehicleId, title, description = '', status = 'draft', modifications = {} } = payload;

  const vehicle = await assertVehicleOwnership(vehicleId, userId);

  const project = new ModificationProject({
    owner: userId,
    vehicle: vehicle._id,
    title: String(title || '').trim(),
    description: String(description || '').trim(),
    status,
    modifications: {
      groundClearance: {
        stockMm: vehicle.stockGroundClearanceMm ?? 155,
        targetMm: vehicle.stockGroundClearanceMm ?? 155,
      },
    },
  });

  if (Object.keys(modifications).length > 0) {
    applyModificationsPatch(project, modifications);
  }

  project.complianceReport = evaluateIndianCompliance(
    vehicle,
    project.modifications.toObject ? project.modifications.toObject() : project.modifications
  );

  await project.save();
  return project;
}

export async function listUserProjects(userId, { vehicleId, status } = {}) {
  const filter = { owner: userId };
  if (vehicleId) filter.vehicle = vehicleId;
  if (status) filter.status = status;

  return ModificationProject.find(filter)
    .populate('vehicle', 'make model variant year registrationNumber vehicleCategory originalPhotos')
    .sort({ updatedAt: -1 });
}

export async function getUserProjectById(projectId, userId) {
  const project = await assertProjectOwnership(projectId, userId);
  await project.populate('vehicle', 'make model variant year registrationNumber vehicleCategory stockGroundClearanceMm rcRegisteredColor originalPhotos');
  return project;
}

export async function updateProjectDetails(projectId, userId, { title, description, status }) {
  const project = await assertProjectOwnership(projectId, userId);

  if (title !== undefined) project.title = String(title).trim();
  if (description !== undefined) project.description = String(description).trim();
  if (status !== undefined) project.status = status;

  await project.save();
  return project;
}

export async function updateProjectModifications(projectId, userId, modificationPatch) {
  const project = await assertProjectOwnership(projectId, userId);
  const vehicle = await assertVehicleOwnership(project.vehicle, userId);

  applyModificationsPatch(project, modificationPatch);

  const modObj = project.modifications.toObject
    ? project.modifications.toObject()
    : project.modifications;
  project.complianceReport = evaluateIndianCompliance(vehicle, modObj);

  if (project.status === 'draft') {
    project.status = 'in_progress';
  }

  await project.save();
  return project;
}

export async function updateSingleModificationDomain(projectId, userId, domain, domainPayload) {
  if (!MODIFICATION_DOMAINS.includes(domain)) {
    throw new AppError(
      `Unsupported modification domain "${domain}". Allowed domains: ${MODIFICATION_DOMAINS.join(', ')}`,
      400,
      'UNKNOWN_MODIFICATION_DOMAIN'
    );
  }
  return updateProjectModifications(projectId, userId, { [domain]: domainPayload });
}

export async function deleteModificationProject(projectId, userId) {
  const project = await assertProjectOwnership(projectId, userId);

  const modifiedAssetIds = (project.modifiedPhotos || [])
    .map((photo) => photo.publicId)
    .filter(Boolean);

  await Promise.all([
    project.deleteOne(),
    ...modifiedAssetIds.map((publicId) => deleteCloudinaryAsset(publicId)),
  ]);

  return { deletedProjectId: project._id.toString() };
}

export function getModificationCatalog() {
  return {
    domains: MODIFICATION_DOMAINS,
    catalog: MODIFICATION_CATALOG,
  };
}
