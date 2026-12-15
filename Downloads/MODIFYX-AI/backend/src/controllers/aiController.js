import {
  generateModifiedVehicleAngle,
  getAiJobById,
  getAiProviderStatus,
  listProjectAiJobs,
} from '../services/aiProviderService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getProviders = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    data: getAiProviderStatus(),
  });
});

export const generateEdit = asyncHandler(async (req, res) => {
  const { projectId, angle, customInstructions } = req.body;
  const result = await generateModifiedVehicleAngle({
    userId: req.user._id,
    projectId,
    angle,
    customInstructions,
  });

  res.status(201).json({
    success: true,
    data: result,
  });
});

export const listJobsForProject = asyncHandler(async (req, res) => {
  const jobs = await listProjectAiJobs(req.params.projectId, req.user._id);

  res.status(200).json({
    success: true,
    data: { jobs },
  });
});

export const getJob = asyncHandler(async (req, res) => {
  const job = await getAiJobById(req.params.jobId, req.user._id);

  res.status(200).json({
    success: true,
    data: { job },
  });
});
