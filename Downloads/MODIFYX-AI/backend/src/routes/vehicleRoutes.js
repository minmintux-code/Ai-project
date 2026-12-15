import { Router } from 'express';
import { create, getOne, list, remove, update } from '../controllers/vehicleController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireFields, validateObjectIdParam } from '../middleware/validateRequest.js';

const router = Router();

router.use(authenticate);

router.post('/', requireFields(['make', 'model', 'year']), create);
router.get('/', list);
router.get('/:vehicleId', validateObjectIdParam('vehicleId'), getOne);
router.patch('/:vehicleId', validateObjectIdParam('vehicleId'), update);
router.delete('/:vehicleId', validateObjectIdParam('vehicleId'), remove);

export default router;
