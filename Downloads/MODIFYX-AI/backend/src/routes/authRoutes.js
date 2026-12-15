import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { getMe, login, register } from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireFields } from '../middleware/validateRequest.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.nodeEnv === 'test' ? 1000 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many authentication attempts. Please try again later.',
    },
  },
});

router.post(
  '/register',
  authLimiter,
  requireFields(['name', 'email', 'password']),
  register
);

router.post(
  '/login',
  authLimiter,
  requireFields(['email', 'password']),
  login
);

router.get('/me', authenticate, getMe);

export default router;
