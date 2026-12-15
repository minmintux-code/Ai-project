import { Router } from 'express';
import {
  evaluateCompliance,
  getProjectCompliance,
  getRules,
} from '../controllers/complianceController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validateObjectIdParam } from '../middleware/validateRequest.js';

const router = Router();

router.get('/rules', getRules);

router.use(authenticate);

router.post('/evaluate', evaluateCompliance);
router.get('/projects/:projectId', validateObjectIdParam('projectId'), getProjectCompliance);

export default router;
