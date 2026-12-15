import { Router } from 'express';
import { create, getOne, list, remove, update } from '../controllers/projectController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireFields, validateObjectIdParam } from '../middleware/validateRequest.js';

const router = Router();

router.use(authenticate);

router.post('/', requireFields(['vehicleId', 'title']), create);
router.get('/', list);
router.get('/:projectId', validateObjectIdParam('projectId'), getOne);
router.patch('/:projectId', validateObjectIdParam('projectId'), update);
router.delete('/:projectId', validateObjectIdParam('projectId'), remove);

export default router;
