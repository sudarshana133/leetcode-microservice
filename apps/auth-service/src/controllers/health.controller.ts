import { Controller } from '@nestjs/common';
import { HealthService } from '../services/health.service';
import { MessagePattern } from '@nestjs/microservices';
import { AUTH_PATTERNS } from '@app/libs/constants/patterns';

@Controller()
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @MessagePattern({ cmd: AUTH_PATTERNS.AUTH_HEALTH_LIVE })
  getLiveStatus() {
    return {
      status: 'ok',
    };
  }

  @MessagePattern({ cmd: AUTH_PATTERNS.AUTH_HEALTH_READY })
  getReadyStatus() {
    return this.healthService.getHealthReadiness();
  }
}
