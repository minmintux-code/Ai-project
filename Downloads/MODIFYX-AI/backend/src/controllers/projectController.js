import {
  createModificationProject,
  deleteModificationProject,
  getUserProjectById,
  listUserProjects,
  updateProjectDetails,
} from '../services/modificationService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const create = asyncHandler(async (req, res) => {
  const project = await createModificationProject(req.user._id, req.body);

  res.status(201).json({
    success: true,
    data: { project },
  });
});

export const list = asyncHandler(async (req, res) => {
  const { vehicleId, status } = req.query;
  const projects = await listUserProjects(req.user._id, { vehicleId, status });

  res.status(200).json({
    success: true,
    data: { projects },
  });
});

export const getOne = asyncHandler(async (req, res) => {
  const project = await getUserProjectById(req.params.projectId, req.user._id);

  res.status(200).json({
    success: true,
    data: { project },
  });
});

export const update = asyncHandler(async (req, res) => {
  const project = await updateProjectDetails(req.params.projectId, req.user._id, req.body);

  res.status(200).json({
    success: true,
    data: { project },
  });
});

export const remove = asyncHandler(async (req, res) => {
  const result = await deleteModificationProject(req.params.projectId, req.user._id);

  res.status(200).json({
    success: true,
    data: result,
  });
});
