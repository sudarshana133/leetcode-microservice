import { BeforeApplicationShutdown, Injectable } from '@nestjs/common';

@Injectable()
export class ShutdownService implements BeforeApplicationShutdown {
  private isShuttingDown: boolean = false;
  private activeRequests: number = 0;

  incrementActiveRequests() {
    this.activeRequests++;
  }

  decrementActiveRequests() {
    this.activeRequests--;
  }

  isShutttingDown(): boolean {
    return this.isShuttingDown;
  }

  async beforeApplicationShutdown() {
    this.isShuttingDown = true;

    const timeout = 30000; // 30 seconds
    const start = Date.now();

    while (this.activeRequests > 0) {
      if (Date.now() - start > timeout) {
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
}
