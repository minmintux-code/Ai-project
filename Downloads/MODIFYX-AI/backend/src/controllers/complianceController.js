import mongoose from 'mongoose';
import {
  evaluateIndianCompliance,
  getComplianceRulesCatalog,
} from '../services/complianceService.js';
import { assertProjectOwnership } from '../services/modificationService.js';
import { assertVehicleOwnership } from '../services/vehicleService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getRules = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    data: getComplianceRulesCatalog(),
  });
});

export const evaluateCompliance = asyncHandler(async (req, res) => {
  const { projectId, vehicleId, modifications } = req.body;

  if (projectId) {
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      throw new AppError('Invalid projectId provided', 400, 'INVALID_OBJECT_ID');
    }

    const project = await assertProjectOwnership(projectId, req.user._id);
    const vehicle = await assertVehicleOwnership(project.vehicle, req.user._id);
    const modPayload =
      modifications ||
      (project.modifications?.toObject ? project.modifications.toObject() : project.modifications);

    const report = evaluateIndianCompliance(vehicle, modPayload);
    if (!modifications) {
      project.complianceReport = report;
      await project.save();
    }

    return res.status(200).json({
      success: true,
      data: {
        projectId: project._id,
        vehicleId: vehicle._id,
        report,
      },
    });
  }

  let vehicle = {};
  if (vehicleId) {
    if (!mongoose.Types.ObjectId.isValid(vehicleId)) {
      throw new AppError('Invalid vehicleId provided', 400, 'INVALID_OBJECT_ID');
    }
    vehicle = await assertVehicleOwnership(vehicleId, req.user._id);
  }

  if (!modifications || typeof modifications !== 'object') {
    throw new AppError(
      'Provide either "projectId" or a "modifications" object to evaluate compliance',
      400,
      'MISSING_COMPLIANCE_INPUT'
    );
  }

  const report = evaluateIndianCompliance(vehicle, modifications);
  return res.status(200).json({
    success: true,
    data: {
      vehicleId: vehicle?._id || null,
      report,
    },
  });
});

export const getProjectCompliance = asyncHandler(async (req, res) => {
  const project = await assertProjectOwnership(req.params.projectId, req.user._id);
  const vehicle = await assertVehicleOwnership(project.vehicle, req.user._id);

  const report = evaluateIndianCompliance(
    vehicle,
    project.modifications?.toObject ? project.modifications.toObject() : project.modifications
  );

  project.complianceReport = report;
  await project.save();

  res.status(200).json({
    success: true,
    data: {
      projectId: project._id,
      vehicleId: vehicle._id,
      report,
    },
  });
});
