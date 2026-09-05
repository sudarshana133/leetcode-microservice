import { Controller } from '@nestjs/common';
import { HealthService } from '../services/health.service';
import { MessagePattern } from '@nestjs/microservices';
import { PROBLEMS_PATTERNS } from '@app/libs/constants/patterns';

@Controller()
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @MessagePattern({ cmd: PROBLEMS_PATTERNS.PROBLEM_HEALTH_LIVE })
  getLiveStatus() {
    return {
      status: 'ok',
    };
  }

  @MessagePattern({
    cmd: PROBLEMS_PATTERNS.PROBLEM_HEALTH_READY,
  })
  async getReadinessCheck() {
    return await this.healthService.getReadinessCheck();
  }
}
