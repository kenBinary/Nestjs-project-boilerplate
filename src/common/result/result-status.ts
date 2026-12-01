import { HttpStatus } from '@nestjs/common';

export const ResultStatuses = {
  Ok: 'Ok',
  Created: 'Created',
  NoContent: 'NoContent',
  Invalid: 'Invalid',
  Unauthorized: 'Unauthorized',
  Forbidden: 'Forbidden',
  NotFound: 'NotFound',
  Conflict: 'Conflict',
  Error: 'Error',
  CriticalError: 'CriticalError',
  Unavailable: 'Unavailable',
} as const;

export type ResultStatus = (typeof ResultStatuses)[keyof typeof ResultStatuses];

export const ResultHttpStatusMap: Record<ResultStatus, HttpStatus> = {
  [ResultStatuses.Ok]: HttpStatus.OK,
  [ResultStatuses.Created]: HttpStatus.CREATED,
  [ResultStatuses.NoContent]: HttpStatus.NO_CONTENT,
  [ResultStatuses.Invalid]: HttpStatus.BAD_REQUEST,
  [ResultStatuses.Unauthorized]: HttpStatus.UNAUTHORIZED,
  [ResultStatuses.Forbidden]: HttpStatus.FORBIDDEN,
  [ResultStatuses.NotFound]: HttpStatus.NOT_FOUND,
  [ResultStatuses.Conflict]: HttpStatus.CONFLICT,
  [ResultStatuses.Error]: HttpStatus.UNPROCESSABLE_ENTITY,
  [ResultStatuses.CriticalError]: HttpStatus.INTERNAL_SERVER_ERROR,
  [ResultStatuses.Unavailable]: HttpStatus.SERVICE_UNAVAILABLE,
};
