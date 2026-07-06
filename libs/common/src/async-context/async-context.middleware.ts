import { Injectable, NestMiddleware } from '@nestjs/common';
import { AsyncContextService } from './async-context.service';
import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';

@Injectable()
export class AsyncContextMiddleware implements NestMiddleware {
  constructor(private readonly asyncContext: AsyncContextService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const requestId = (req.headers['x-request-id'] as string) ?? randomUUID();

    req.headers['x-request-id'] = requestId;

    this.asyncContext.run(
      {
        requestId,
      },
      () => {
        next();
      },
    );
  }
}
