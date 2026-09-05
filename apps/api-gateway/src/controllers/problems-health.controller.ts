import { PROBLEMS_PATTERNS } from '@app/libs/constants/patterns';
import { SERVICES } from '@app/libs/constants/services';
import { Controller, Get, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { catchRpcException } from '../common/operators/catch-rpc-exception.operator';

@Controller('problems-health')
export class ProblemsHealthController {
  constructor(
    @Inject(SERVICES.PROBLEM)
    private readonly problemService: ClientProxy,
  ) {}

  @Get('live')
  liveness() {
    return firstValueFrom(
      this.problemService
        .send(
          {
            cmd: PROBLEMS_PATTERNS.PROBLEM_HEALTH_LIVE,
          },
          {},
        )
        .pipe(catchRpcException()),
    );
  }

  @Get('ready')
  readiness() {
    return firstValueFrom(
      this.problemService
        .send(
          {
            cmd: PROBLEMS_PATTERNS.PROBLEM_HEALTH_READY,
          },
          {},
        )
        .pipe(catchRpcException()),
    );
  }
}
