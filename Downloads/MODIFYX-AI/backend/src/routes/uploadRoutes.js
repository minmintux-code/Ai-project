import { Router } from 'express';
import {
  getAngleSpecs,
  removeAngle,
  uploadAngle,
  uploadBatch,
} from '../controllers/uploadController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  uploadBatchAngles,
  uploadSingleAngle,
  validateUploadedSignatures,
} from '../middleware/uploadMiddleware.js';
import { validateObjectIdParam } from '../middleware/validateRequest.js';
import { assertValidAngle } from '../services/uploadService.js';
import { assertVehicleOwnership } from '../services/vehicleService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

const verifyVehicleOwnerBeforeUpload = asyncHandler(async (req, _res, next) => {
  await assertVehicleOwnership(req.params.vehicleId, req.user._id);
  next();
});

const verifyAngleParam = (req, _res, next) => {
  try {
    assertValidAngle(req.params.angle);
    next();
  } catch (error) {
    next(error);
  }
};

router.get('/angles', getAngleSpecs);

router.use(authenticate);

router.post(
  '/vehicles/:vehicleId/angle/:angle',
  validateObjectIdParam('vehicleId'),
  verifyAngleParam,
  verifyVehicleOwnerBeforeUpload,
  uploadSingleAngle,
  validateUploadedSignatures,
  uploadAngle
);

router.post(
  '/vehicles/:vehicleId/batch',
  validateObjectIdParam('vehicleId'),
  verifyVehicleOwnerBeforeUpload,
  uploadBatchAngles,
  validateUploadedSignatures,
  uploadBatch
);

router.delete(
  '/vehicles/:vehicleId/angle/:angle',
  validateObjectIdParam('vehicleId'),
  verifyAngleParam,
  verifyVehicleOwnerBeforeUpload,
  removeAngle
);

export default router;
