import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ZodValidationException } from 'nestjs-zod';
import { ZodError } from 'zod';
import { ResultException } from '../errors/result.exception.js';
import {
  ErrorHttpStatusMap,
  ErrorTitlesMap,
  ErrorTypes,
} from '../problem-details/error-types.enum.js';
import {
  CreateFromResult,
  ProblemDetails,
  ProblemErrorItem,
} from '../problem-details/problem-details.js';
import { ResultStatuses } from '../result/result-status.js';

export const STATUS_TITLES_MAP: Record<HttpStatus, string> = {
  [HttpStatus.CONTINUE]: 'Continue',
  [HttpStatus.SWITCHING_PROTOCOLS]: 'Switching Protocols',
  [HttpStatus.PROCESSING]: 'Processing',
  [HttpStatus.EARLYHINTS]: 'Early Hints',
  [HttpStatus.OK]: 'OK',
  [HttpStatus.CREATED]: 'Created',
  [HttpStatus.ACCEPTED]: 'Accepted',
  [HttpStatus.NON_AUTHORITATIVE_INFORMATION]: 'Non-Authoritative Information',
  [HttpStatus.NO_CONTENT]: 'No Content',
  [HttpStatus.RESET_CONTENT]: 'Reset Content',
  [HttpStatus.PARTIAL_CONTENT]: 'Partial Content',
  [HttpStatus.MULTI_STATUS]: 'Multi-Status',
  [HttpStatus.ALREADY_REPORTED]: 'Already Reported',
  [HttpStatus.CONTENT_DIFFERENT]: 'Content Different',
  [HttpStatus.AMBIGUOUS]: 'Ambiguous',
  [HttpStatus.MOVED_PERMANENTLY]: 'Moved Permanently',
  [HttpStatus.FOUND]: 'Found',
  [HttpStatus.SEE_OTHER]: 'See Other',
  [HttpStatus.NOT_MODIFIED]: 'Not Modified',
  [HttpStatus.TEMPORARY_REDIRECT]: 'Temporary Redirect',
  [HttpStatus.PERMANENT_REDIRECT]: 'Permanent Redirect',
  [HttpStatus.BAD_REQUEST]: 'Bad Request',
  [HttpStatus.UNAUTHORIZED]: 'Unauthorized',
  [HttpStatus.PAYMENT_REQUIRED]: 'Payment Required',
  [HttpStatus.FORBIDDEN]: 'Forbidden',
  [HttpStatus.NOT_FOUND]: 'Not Found',
  [HttpStatus.METHOD_NOT_ALLOWED]: 'Method Not Allowed',
  [HttpStatus.NOT_ACCEPTABLE]: 'Not Acceptable',
  [HttpStatus.PROXY_AUTHENTICATION_REQUIRED]: 'Proxy Authentication Required',
  [HttpStatus.REQUEST_TIMEOUT]: 'Request Timeout',
  [HttpStatus.CONFLICT]: 'Conflict',
  [HttpStatus.GONE]: 'Gone',
  [HttpStatus.LENGTH_REQUIRED]: 'Length Required',
  [HttpStatus.PRECONDITION_FAILED]: 'Precondition Failed',
  [HttpStatus.PAYLOAD_TOO_LARGE]: 'Payload Too Large',
  [HttpStatus.URI_TOO_LONG]: 'URI Too Long',
  [HttpStatus.UNSUPPORTED_MEDIA_TYPE]: 'Unsupported Media Type',
  [HttpStatus.REQUESTED_RANGE_NOT_SATISFIABLE]:
    'Requested Range Not Satisfiable',
  [HttpStatus.EXPECTATION_FAILED]: 'Expectation Failed',
  [HttpStatus.I_AM_A_TEAPOT]: "I'm a Teapot",
  [HttpStatus.MISDIRECTED]: 'Misdirected Request',
  [HttpStatus.UNPROCESSABLE_ENTITY]: 'Unprocessable Entity',
  [HttpStatus.LOCKED]: 'Locked',
  [HttpStatus.FAILED_DEPENDENCY]: 'Failed Dependency',
  [HttpStatus.PRECONDITION_REQUIRED]: 'Precondition Required',
  [HttpStatus.TOO_MANY_REQUESTS]: 'Too Many Requests',
  [HttpStatus.UNRECOVERABLE_ERROR]: 'Unrecoverable Error',
  [HttpStatus.INTERNAL_SERVER_ERROR]: 'Internal Server Error',
  [HttpStatus.NOT_IMPLEMENTED]: 'Not Implemented',
  [HttpStatus.BAD_GATEWAY]: 'Bad Gateway',
  [HttpStatus.SERVICE_UNAVAILABLE]: 'Service Unavailable',
  [HttpStatus.GATEWAY_TIMEOUT]: 'Gateway Timeout',
  [HttpStatus.HTTP_VERSION_NOT_SUPPORTED]: 'HTTP Version Not Supported',
  [HttpStatus.INSUFFICIENT_STORAGE]: 'Insufficient Storage',
  [HttpStatus.LOOP_DETECTED]: 'Loop Detected',
};

@Catch()
export class UnhandledExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(UnhandledExceptionFilter.name);

  constructor(private readonly isProduction = false) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let title = 'An error occurred while processing your request.';
    let type = 'about:blank';
    let detail: string | undefined;
    let errors: ProblemErrorItem[] | undefined;

    if (exception instanceof ZodValidationException) {
      status = ErrorHttpStatusMap[ErrorTypes.Validation];
      title = ErrorTitlesMap[ErrorTypes.Validation];
      detail = 'One or more validation errors occurred.';
      type = 'https://datatracker.ietf.org/doc/html/rfc9110#section-15.5.1';
      const zodError = exception.getZodError();

      if (zodError instanceof ZodError) {
        errors = zodError.issues.map((issue) => {
          const field = issue.path.join('.');
          return {
            ...(field ? { field } : {}),
            detail: issue.message,
          };
        });
      }
    } else if (exception instanceof ResultException) {
      const problem = CreateFromResult(exception.result);
      status = problem.status;
      title = problem.title;
      type = problem.type;
      detail = problem.detail;
      errors = problem.errors;

      if (exception.result.status === ResultStatuses.CriticalError) {
        this.logger.error(exception.result.error);
        if (this.isProduction) {
          detail = 'An error occurred while processing your request.';
          errors = undefined;
        }
      }
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === 'string') {
        title = STATUS_TITLES_MAP[status];
        detail = res;
      } else if (typeof res === 'object' && res !== null) {
        const body = res as Record<string, unknown>;
        title =
          typeof body.error === 'string'
            ? body.error
            : STATUS_TITLES_MAP[status];

        if (typeof body.message === 'string') {
          detail = body.message;
        } else if (Array.isArray(body.message)) {
          detail = 'One or more validation errors occurred.';
          errors = body.message.map((msg) => ({ detail: String(msg) }));
        }
      } else {
        title = STATUS_TITLES_MAP[status];
      }
    } else if (exception instanceof Error) {
      this.logger.error(exception.message, exception.stack);
      if (!this.isProduction) {
        detail = exception.message;
      }
    } else {
      this.logger.error(`Unhandled non-Error exception: ${String(exception)}`);
    }

    const problemDetails: ProblemDetails = {
      type,
      title,
      status,
      ...(detail ? { detail } : {}),
      instance: request.url,
      ...(errors ? { errors } : {}),
    };

    response
      .status(status)
      .contentType('application/problem+json')
      .json(problemDetails);
  }
}
