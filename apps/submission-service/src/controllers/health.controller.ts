import { Controller } from '@nestjs/common';
import { HealthService } from '../services/health.service';
import { MessagePattern } from '@nestjs/microservices';
import { SUBMISSIONS_PATTERNS } from '@app/libs/constants/patterns';

@Controller()
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @MessagePattern({
    cmd: SUBMISSIONS_PATTERNS.SUBMISSION_HEALTH_LIVE,
  })
  getLiveStatus() {
    return {
      status: 'ok',
    };
  }

  @MessagePattern({
    cmd: SUBMISSIONS_PATTERNS.SUBMISSION_HEALTH_READY,
  })
  getReadinessCheck() {
    return this.healthService.getReadinessCheck();
  }
}
