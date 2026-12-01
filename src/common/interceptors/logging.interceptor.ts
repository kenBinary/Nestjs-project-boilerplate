import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Logging');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const http = context.switchToHttp();
    const req = http.getRequest();
    const method = req.method;
    const url = req.url;
    const userId = req.user?.userId ?? 'Anonymous';
    const handlerName = context.getHandler().name;
    const className = context.getClass().name;

    this.logger.log(
      `Executing ${className}.${handlerName} [${method} ${url}] by User: ${userId}`,
    );

    return next.handle().pipe(
      tap({
        next: () => {
          this.logger.log(
            `Completed ${className}.${handlerName} [${method} ${url}]`,
          );
        },
        error: (err) => {
          this.logger.error(
            `Failed ${className}.${handlerName} [${method} ${url}]: ${err.message}`,
          );
        },
      }),
    );
  }
}
