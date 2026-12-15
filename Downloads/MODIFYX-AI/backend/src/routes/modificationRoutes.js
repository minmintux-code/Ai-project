import { Router } from 'express';
import {
  getCatalog,
  getProjectModifications,
  patchDomainModification,
  patchProjectModifications,
} from '../controllers/modificationController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validateObjectIdParam } from '../middleware/validateRequest.js';

const router = Router();

router.get('/catalog', getCatalog);

router.use(authenticate);

router.get('/:projectId', validateObjectIdParam('projectId'), getProjectModifications);
router.patch('/:projectId', validateObjectIdParam('projectId'), patchProjectModifications);
router.patch(
  '/:projectId/domain/:domain',
  validateObjectIdParam('projectId'),
  patchDomainModification
);

export default router;
