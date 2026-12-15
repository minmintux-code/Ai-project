import {
  createVehicle,
  deleteUserVehicle,
  getUserVehicleById,
  listUserVehicles,
  updateUserVehicle,
} from '../services/vehicleService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const create = asyncHandler(async (req, res) => {
  const vehicle = await createVehicle(req.user._id, req.body);

  res.status(201).json({
    success: true,
    data: { vehicle },
  });
});

export const list = asyncHandler(async (req, res) => {
  const { category, page, limit } = req.query;
  const result = await listUserVehicles(req.user._id, { category, page, limit });

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getOne = asyncHandler(async (req, res) => {
  const vehicle = await getUserVehicleById(req.params.vehicleId, req.user._id);

  res.status(200).json({
    success: true,
    data: { vehicle },
  });
});

export const update = asyncHandler(async (req, res) => {
  const vehicle = await updateUserVehicle(req.params.vehicleId, req.user._id, req.body);

  res.status(200).json({
    success: true,
    data: { vehicle },
  });
});

export const remove = asyncHandler(async (req, res) => {
  const result = await deleteUserVehicle(req.params.vehicleId, req.user._id);

  res.status(200).json({
    success: true,
    data: result,
  });
});
