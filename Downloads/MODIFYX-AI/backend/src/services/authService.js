import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

function issueJwtToken(user) {
  if (!env.jwt.secret) {
    throw new AppError(
      'Server JWT_SECRET is not configured. Set JWT_SECRET in your environment.',
      500,
      'JWT_SECRET_MISSING'
    );
  }

  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );
}

export async function registerUser({ name, email, password }) {
  if (!password || typeof password !== 'string' || password.length < 8) {
    throw new AppError('Password must be at least 8 characters long', 400, 'WEAK_PASSWORD');
  }

  const normalizedEmail = String(email || '').trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError('An account with this email already exists', 409, 'EMAIL_ALREADY_REGISTERED');
  }

  const passwordHash = await bcrypt.hash(password, env.bcryptSaltRounds);
  const user = await User.create({
    name: String(name || '').trim(),
    email: normalizedEmail,
    passwordHash,
  });

  const token = issueJwtToken(user);
  return { user: user.toJSON(), token };
}

export async function loginUser({ email, password }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail || !password) {
    throw new AppError('Email and password are required', 400, 'MISSING_CREDENTIALS');
  }

  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  if (!user.isActive) {
    throw new AppError('Account is disabled', 403, 'ACCOUNT_DISABLED');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = issueJwtToken(user);
  return { user: user.toJSON(), token };
}

export async function getUserProfile(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User account not found', 404, 'USER_NOT_FOUND');
  }
  return user.toJSON();
}
