import { Module } from '@nestjs/common';
import { ShutdownService } from './shutdown.service';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { RequestTrackingInterceptor } from './request-tracking.interceptor';

@Module({
  providers: [
    ShutdownService,
    {
      provide: APP_INTERCEPTOR,
      useClass: RequestTrackingInterceptor,
    },
  ],
  exports: [ShutdownService],
})
export class ShutdownModule {}
