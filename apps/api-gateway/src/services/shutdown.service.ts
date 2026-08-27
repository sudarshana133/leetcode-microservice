import { Injectable, OnApplicationShutdown } from '@nestjs/common';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';

@Injectable()
export class ShutdownService implements OnApplicationShutdown {
  private isShuttingDown: boolean = false;
  private activeRequests: number = 0;

  constructor(
    @InjectPinoLogger(ShutdownService.name)
    private readonly logger: PinoLogger,
  ) {}

  incrementActiveRequests() {
    this.activeRequests++;
  }

  decrementActiveRequests() {
    this.activeRequests--;
  }

  isShutDown(): boolean {
    return this.isShuttingDown;
  }

  async onApplicationShutdown(signal?: string) {
    this.isShuttingDown = true;
    this.logger.warn(`Api gateway shutting down. Signal: ${signal}`);

    const timeout = 30000; // 30 seconds
    const start = Date.now();

    while (this.activeRequests > 0) {
      if (Date.now() - start > timeout) {
        this.logger.warn(
          `timeout waiting for ${this.activeRequests} requests.`,
        );
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    this.logger.info('Graceful shutdown complete');
  }
}
