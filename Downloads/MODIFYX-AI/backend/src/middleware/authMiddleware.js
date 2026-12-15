import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new AppError('Authentication token is required', 401, 'AUTH_TOKEN_MISSING');
  }

  if (!env.jwt.secret) {
    throw new AppError(
      'Server authentication is not configured (missing JWT_SECRET)',
      500,
      'JWT_SECRET_MISSING'
    );
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwt.secret);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AppError('Authentication token has expired', 401, 'AUTH_TOKEN_EXPIRED');
    }
    throw new AppError('Invalid authentication token', 401, 'AUTH_TOKEN_INVALID');
  }

  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive) {
    throw new AppError('Account no longer active or not found', 401, 'USER_UNAUTHORIZED');
  }

  req.user = user;
  next();
});
