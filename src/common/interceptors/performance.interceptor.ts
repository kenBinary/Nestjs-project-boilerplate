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
export class PerformanceInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Performance');
  private readonly THRESHOLD_MS = 500;

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const now = Date.now();
    const http = context.switchToHttp();
    const req = http.getRequest();
    const method = req.method;
    const url = req.url;
    const userId = req.user?.userId ?? 'Anonymous';

    return next.handle().pipe(
      tap(() => {
        const elapsed = Date.now() - now;
        if (elapsed > this.THRESHOLD_MS) {
          this.logger.warn(
            `Long Running Request: ${method} ${url} (${elapsed}ms) User: ${userId}`,
          );
        } else {
          this.logger.log(
            `Request: ${method} ${url} (${elapsed}ms) User: ${userId}`,
          );
        }
      }),
    );
  }
}
