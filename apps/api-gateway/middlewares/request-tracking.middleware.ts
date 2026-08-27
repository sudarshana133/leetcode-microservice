import { Injectable, NestMiddleware } from '@nestjs/common';
import { ShutdownService } from '../src/services/shutdown.service';
import { NextFunction, Request, Response } from 'express';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';

@Injectable()
export class RequestTrackingMiddleware implements NestMiddleware {
  constructor(
    private shutdownService: ShutdownService,
    @InjectPinoLogger() private readonly logger: PinoLogger,
  ) {}

  use(req: Request, res: Response, next: NextFunction) {
    if (this.shutdownService.isShutDown()) {
      this.logger.warn('Request tracking middleware: server is shutting down');
      res.setHeader('Connection', 'close');
      res.status(503).json({
        message: 'Server is shutting down',
      });
      return;
    }

    this.shutdownService.incrementActiveRequests();
    let decremented = false;
    const cleanup = () => {
      if (!decremented) {
        decremented = true;
        this.shutdownService.decrementActiveRequests();
      }
    };
    res.on('finish', cleanup);
    res.on('close', cleanup);
    next();
  }
}
