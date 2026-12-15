import {
  ALL_VEHICLE_ANGLES,
  ANGLE_METADATA,
  OPTIONAL_45_ANGLES,
  PRIMARY_ANGLES,
} from '../constants/vehicleAngles.js';
import {
  deleteVehicleAngle,
  uploadBatchVehicleAngles,
  uploadSingleVehicleAngle,
} from '../services/uploadService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAngleSpecs = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      primaryAngles: PRIMARY_ANGLES,
      optional45Angles: OPTIONAL_45_ANGLES,
      allAngles: ALL_VEHICLE_ANGLES,
      metadata: ANGLE_METADATA,
    },
  });
});

export const uploadAngle = asyncHandler(async (req, res) => {
  const result = await uploadSingleVehicleAngle({
    vehicleId: req.params.vehicleId,
    userId: req.user._id,
    angle: req.params.angle,
    file: req.file,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const uploadBatch = asyncHandler(async (req, res) => {
  const result = await uploadBatchVehicleAngles({
    vehicleId: req.params.vehicleId,
    userId: req.user._id,
    filesByAngle: req.files,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const removeAngle = asyncHandler(async (req, res) => {
  const result = await deleteVehicleAngle({
    vehicleId: req.params.vehicleId,
    userId: req.user._id,
    angle: req.params.angle,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});
