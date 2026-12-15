import {
  getModificationCatalog,
  getUserProjectById,
  updateProjectModifications,
  updateSingleModificationDomain,
} from '../services/modificationService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getCatalog = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    data: getModificationCatalog(),
  });
});

export const getProjectModifications = asyncHandler(async (req, res) => {
  const project = await getUserProjectById(req.params.projectId, req.user._id);

  res.status(200).json({
    success: true,
    data: {
      projectId: project._id,
      vehicleId: project.vehicle?._id || project.vehicle,
      modifications: project.modifications,
      complianceReport: project.complianceReport,
    },
  });
});

export const patchProjectModifications = asyncHandler(async (req, res) => {
  const project = await updateProjectModifications(
    req.params.projectId,
    req.user._id,
    req.body.modifications ?? req.body
  );

  res.status(200).json({
    success: true,
    data: {
      projectId: project._id,
      modifications: project.modifications,
      complianceReport: project.complianceReport,
      status: project.status,
    },
  });
});

export const patchDomainModification = asyncHandler(async (req, res) => {
  const project = await updateSingleModificationDomain(
    req.params.projectId,
    req.user._id,
    req.params.domain,
    req.body
  );

  res.status(200).json({
    success: true,
    data: {
      projectId: project._id,
      domain: req.params.domain,
      modifications: project.modifications,
      complianceReport: project.complianceReport,
    },
  });
});
