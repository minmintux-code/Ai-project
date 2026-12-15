import mongoose from 'mongoose';
import { AppError } from '../utils/AppError.js';

export function validateObjectIdParam(paramName = 'id') {
  return (req, _res, next) => {
    const value = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(value)) {
      return next(
        new AppError(`Invalid resource identifier for "${paramName}"`, 400, 'INVALID_OBJECT_ID', {
          param: paramName,
          value,
        })
      );
    }
    return next();
  };
}

export function requireFields(requiredFields = []) {
  return (req, _res, next) => {
    const missing = [];
    for (const field of requiredFields) {
      const value = req.body?.[field];
      if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
        missing.push(field);
      }
    }
    if (missing.length > 0) {
      return next(
        new AppError(
          `Missing required field(s): ${missing.join(', ')}`,
          400,
          'MISSING_REQUIRED_FIELDS',
          { missing }
        )
      );
    }
    return next();
  };
}
