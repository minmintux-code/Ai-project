import multer from 'multer';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export function notFoundHandler(req, _res, next) {
  next(new AppError(`Endpoint not found: ${req.method} ${req.originalUrl}`, 404, 'ROUTE_NOT_FOUND'));
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'An unexpected error occurred';
  let details = err.details || null;

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      statusCode = 413;
      code = 'FILE_TOO_LARGE';
      message = `Image file exceeds maximum allowed size of ${env.uploads.maxImageSizeMb} MB`;
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      statusCode = 400;
      code = 'UNEXPECTED_UPLOAD_FIELD';
      message = `Unexpected upload field "${err.field}". Check allowed angle field names.`;
    } else {
      statusCode = 400;
      code = err.code || 'UPLOAD_ERROR';
    }
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Request validation failed';
    details = Object.values(err.errors || {}).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  } else if (err.name === 'CastError') {
    statusCode = 400;
    code = 'INVALID_IDENTIFIER';
    message = `Invalid value "${err.value}" for field "${err.path}"`;
  } else if (err.code === 11000) {
    statusCode = 409;
    code = 'DUPLICATE_RESOURCE';
    const duplicateFields = Object.keys(err.keyValue || {});
    message = `A record with the same ${duplicateFields.join(', ') || 'value'} already exists`;
    details = { fields: duplicateFields };
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    code = 'AUTH_TOKEN_INVALID';
    message = err.message;
  }

  if (statusCode >= 500 && env.nodeEnv !== 'test') {
    console.error(`[error] ${code} (${statusCode}):`, err);
  }

  const responsePayload = {
    success: false,
    error: {
      code,
      message,
      ...(details ? { details } : {}),
      ...(!env.isProduction && err.stack ? { stack: err.stack } : {}),
    },
  };

  res.status(statusCode).json(responsePayload);
}
