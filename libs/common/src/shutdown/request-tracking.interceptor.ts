import {
  CallHandler,
  ExecutionContext,
  HttpStatus,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { finalize, Observable } from 'rxjs';
import { RpcException } from '@nestjs/microservices';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { ShutdownService } from './shutdown.service';

@Injectable()
export class RequestTrackingInterceptor implements NestInterceptor {
  constructor(
    private readonly shutDownService: ShutdownService,
    @InjectPinoLogger(RequestTrackingInterceptor.name)
    private readonly logger: PinoLogger,
  ) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ): Observable<any> {
    if (this.shutDownService.isShutttingDown()) {
      this.logger.warn(
        'Request tracking interceptor: service is shutting down',
      );
      throw new RpcException({
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        message: 'Service is shutting down',
      });
    }
    this.logger.debug('Request tracking interceptor: request started');
    this.shutDownService.incrementActiveRequests();

    return next.handle().pipe(
      finalize(() => {
        this.logger.debug('Request tracking interceptor: request finished');
        this.shutDownService.decrementActiveRequests();
      }),
    );
  }
}
