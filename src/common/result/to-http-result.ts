import { HttpStatus } from '@nestjs/common';
import type { Response } from 'express';
import { ResultException } from '../errors/result.exception.js';
import { Result } from './result.js';
import { ResultHttpStatusMap, ResultStatuses } from './result-status.js';

export function toHttpResult<T>(
  result: Result<T>,
  res: Response,
): T | undefined {
  if (result.isFailure) {
    throw new ResultException(result);
  }

  const status = ResultHttpStatusMap[result.status] ?? HttpStatus.OK;
  res.status(status);

  if (result.status === ResultStatuses.NoContent) {
    return undefined;
  }

  return result.value ?? undefined;
}
