import { Injectable, OnApplicationShutdown } from '@nestjs/common';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';

@Injectable()
export class ShutdownService implements OnApplicationShutdown {
  constructor(
    @InjectPinoLogger(ShutdownService.name)
    private readonly logger: PinoLogger,
  ) {}

  onApplicationShutdown(signal?: string) {
    this.logger.warn(`Api gateway shutting down. Signal: ${signal}`);
  }
}
