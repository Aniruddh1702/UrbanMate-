import { ErrorCode, ErrorCodeType } from '../constants/errors.js';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: ErrorCodeType;
  public readonly isOperational: boolean;
  public readonly details?: unknown;

  constructor(
    message: string,
    statusCode = 500,
    code: ErrorCodeType = ErrorCode.INTERNAL_SERVER_ERROR,
    isOperational = true,
    details?: unknown
  ) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = isOperational;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message: string, details?: unknown): AppError {
    return new AppError(message, 400, ErrorCode.BAD_REQUEST, true, details);
  }

  static validation(message: string, details?: unknown): AppError {
    return new AppError(message, 422, ErrorCode.VALIDATION_ERROR, true, details);
  }

  static unauthorized(message = 'Authentication required'): AppError {
    return new AppError(message, 401, ErrorCode.UNAUTHORIZED, true);
  }

  static forbidden(message = 'Access denied'): AppError {
    return new AppError(message, 403, ErrorCode.FORBIDDEN, true);
  }

  static notFound(message = 'Resource not found'): AppError {
    return new AppError(message, 404, ErrorCode.NOT_FOUND, true);
  }

  static conflict(message: string): AppError {
    return new AppError(message, 409, ErrorCode.CONFLICT, true);
  }

  static tooManyRequests(message = 'Too many requests. Please try again later.'): AppError {
    return new AppError(message, 429, ErrorCode.RATE_LIMIT_EXCEEDED, true);
  }

  static internal(message = 'Internal server error'): AppError {
    return new AppError(message, 500, ErrorCode.INTERNAL_SERVER_ERROR, false);
  }
}

