import { ErrorType, ErrorTypes } from '../problem-details/error-types.enum.js';
import { ResultStatus, ResultStatuses } from './result-status.js';

export interface ValidationError {
  identifier?: string;
  errorMessage: string;
  errorCode?: string;
}

export class Result<T = null> {
  readonly isSuccess: boolean;
  readonly isFailure: boolean;
  readonly status: ResultStatus;
  readonly errorType: ErrorType | null;
  readonly error: string | null;
  readonly validationErrors: ValidationError[];
  readonly value: T | null;

  private constructor(
    isSuccess: boolean,
    status: ResultStatus,
    errorType: ErrorType | null,
    error: string | null,
    value: T | null,
    validationErrors: ValidationError[] = [],
  ) {
    this.isSuccess = isSuccess;
    this.isFailure = !isSuccess;
    this.status = status;
    this.errorType = errorType;
    this.error = error;
    this.value = value;
    this.validationErrors = validationErrors;
  }

  static success<U = null>(value?: U): Result<U> {
    return new Result<U>(true, ResultStatuses.Ok, null, null, value ?? null);
  }

  static created<U>(value: U): Result<U> {
    return new Result<U>(true, ResultStatuses.Created, null, null, value);
  }

  static noContent<U = null>(): Result<U> {
    return new Result<U>(true, ResultStatuses.NoContent, null, null, null);
  }

  static invalid<U = never>(
    errors: string | string[] | ValidationError[],
  ): Result<U> {
    const normalized: ValidationError[] = Array.isArray(errors)
      ? errors.map((e) => (typeof e === 'string' ? { errorMessage: e } : e))
      : [{ errorMessage: errors }];

    const summary = normalized.map((e) => e.errorMessage).join('; ');

    return new Result<U>(
      false,
      ResultStatuses.Invalid,
      ErrorTypes.Validation,
      summary,
      null,
      normalized,
    );
  }

  static unauthorized<U = never>(error = 'Unauthorized'): Result<U> {
    return new Result<U>(
      false,
      ResultStatuses.Unauthorized,
      ErrorTypes.Unauthorized,
      error,
      null,
    );
  }

  static forbidden<U = never>(error = 'Forbidden'): Result<U> {
    return new Result<U>(
      false,
      ResultStatuses.Forbidden,
      ErrorTypes.Forbidden,
      error,
      null,
    );
  }

  static notFound<U = never>(error = 'Not Found'): Result<U> {
    return new Result<U>(
      false,
      ResultStatuses.NotFound,
      ErrorTypes.NotFound,
      error,
      null,
    );
  }

  static conflict<U = never>(error = 'Conflict'): Result<U> {
    return new Result<U>(
      false,
      ResultStatuses.Conflict,
      ErrorTypes.Conflict,
      error,
      null,
    );
  }

  static error<U = never>(error: string): Result<U> {
    return new Result<U>(
      false,
      ResultStatuses.Error,
      ErrorTypes.Error,
      error,
      null,
    );
  }

  static criticalError<U = never>(error: string): Result<U> {
    return new Result<U>(
      false,
      ResultStatuses.CriticalError,
      ErrorTypes.CriticalError,
      error,
      null,
    );
  }

  static unavailable<U = never>(error = 'Service Unavailable'): Result<U> {
    return new Result<U>(
      false,
      ResultStatuses.Unavailable,
      ErrorTypes.Unavailable,
      error,
      null,
    );
  }
}
