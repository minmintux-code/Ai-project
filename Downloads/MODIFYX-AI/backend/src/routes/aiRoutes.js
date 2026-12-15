import { Router } from 'express';
import {
  generateEdit,
  getJob,
  getProviders,
  listJobsForProject,
} from '../controllers/aiController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireFields, validateObjectIdParam } from '../middleware/validateRequest.js';

const router = Router();

router.get('/providers', getProviders);

router.use(authenticate);

router.post('/generate', requireFields(['projectId', 'angle']), generateEdit);
router.get('/projects/:projectId/jobs', validateObjectIdParam('projectId'), listJobsForProject);
router.get('/jobs/:jobId', validateObjectIdParam('jobId'), getJob);

export default router;
