import { Result } from '../result/result.js';
import { ErrorHttpStatusMap, ErrorTitlesMap } from './error-types.enum.js';

export interface ProblemErrorItem {
  field?: string;
  detail: string;
}

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  errorCode?: string;
  errors?: ProblemErrorItem[];
}

export function CreateFromResult(result: Result<unknown>): ProblemDetails {
  if (result.isSuccess || result.errorType === null) {
    throw new Error('Cannot create ProblemDetails from a successful Result');
  }

  const errors: ProblemErrorItem[] | undefined =
    result.validationErrors.length > 0
      ? result.validationErrors.map((e) => ({
          ...(e.identifier ? { field: e.identifier } : {}),
          detail: e.errorMessage,
        }))
      : result.error
        ? [{ detail: result.error }]
        : undefined;

  return {
    status: ErrorHttpStatusMap[result.errorType],
    title: ErrorTitlesMap[result.errorType],
    detail: result.error ?? undefined,
    errors,
    type: 'about:blank',
  };
}
