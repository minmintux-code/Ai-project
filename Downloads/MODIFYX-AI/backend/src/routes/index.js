import { Router } from 'express';
import aiRoutes from './aiRoutes.js';
import authRoutes from './authRoutes.js';
import complianceRoutes from './complianceRoutes.js';
import healthRoutes from './healthRoutes.js';
import modificationRoutes from './modificationRoutes.js';
import projectRoutes from './projectRoutes.js';
import uploadRoutes from './uploadRoutes.js';
import vehicleRoutes from './vehicleRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/vehicles', vehicleRoutes);
router.use('/uploads', uploadRoutes);
router.use('/projects', projectRoutes);
router.use('/modifications', modificationRoutes);
router.use('/ai', aiRoutes);
router.use('/compliance', complianceRoutes);

export default router;
