import { HttpStatus } from '@nestjs/common';
import { ResultStatus, ResultStatuses } from '../result/result-status.js';

export const ErrorTypes = {
  BadRequest: 'BadRequest',
  Validation: 'Validation',
  NotFound: 'NotFound',
  Conflict: 'Conflict',
  Unauthorized: 'Unauthorized',
  Forbidden: 'Forbidden',
  Error: 'Error',
  CriticalError: 'CriticalError',
  Unavailable: 'Unavailable',
} as const;

export type ErrorType = (typeof ErrorTypes)[keyof typeof ErrorTypes];

export const ErrorHttpStatusMap: Record<ErrorType, HttpStatus> = {
  [ErrorTypes.BadRequest]: HttpStatus.BAD_REQUEST,
  [ErrorTypes.Validation]: HttpStatus.BAD_REQUEST,
  [ErrorTypes.NotFound]: HttpStatus.NOT_FOUND,
  [ErrorTypes.Conflict]: HttpStatus.CONFLICT,
  [ErrorTypes.Unauthorized]: HttpStatus.UNAUTHORIZED,
  [ErrorTypes.Forbidden]: HttpStatus.FORBIDDEN,
  [ErrorTypes.Error]: HttpStatus.UNPROCESSABLE_ENTITY,
  [ErrorTypes.CriticalError]: HttpStatus.INTERNAL_SERVER_ERROR,
  [ErrorTypes.Unavailable]: HttpStatus.SERVICE_UNAVAILABLE,
};

export const ErrorTitlesMap: Record<ErrorType, string> = {
  [ErrorTypes.BadRequest]: 'Bad Request',
  [ErrorTypes.Validation]: 'Validation Error',
  [ErrorTypes.NotFound]: 'Not Found',
  [ErrorTypes.Conflict]: 'Conflict',
  [ErrorTypes.Unauthorized]: 'Unauthorized',
  [ErrorTypes.Forbidden]: 'Forbidden',
  [ErrorTypes.Error]: 'Unprocessable Entity',
  [ErrorTypes.CriticalError]: 'Internal Server Error',
  [ErrorTypes.Unavailable]: 'Service Unavailable',
};

export const ErrorTypeToResultStatusMap: Record<ErrorType, ResultStatus> = {
  [ErrorTypes.BadRequest]: ResultStatuses.Invalid,
  [ErrorTypes.Validation]: ResultStatuses.Invalid,
  [ErrorTypes.NotFound]: ResultStatuses.NotFound,
  [ErrorTypes.Conflict]: ResultStatuses.Conflict,
  [ErrorTypes.Unauthorized]: ResultStatuses.Unauthorized,
  [ErrorTypes.Forbidden]: ResultStatuses.Forbidden,
  [ErrorTypes.Error]: ResultStatuses.Error,
  [ErrorTypes.CriticalError]: ResultStatuses.CriticalError,
  [ErrorTypes.Unavailable]: ResultStatuses.Unavailable,
};
