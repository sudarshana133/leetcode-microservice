import { SUBMISSIONS_PATTERNS } from '@app/libs/constants/patterns';
import { SERVICES } from '@app/libs/constants/services';
import { Controller, Get, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { catchRpcException } from '../common/operators/catch-rpc-exception.operator';

@Controller('submission-health')
export class SubmissionHealthController {
  constructor(
    @Inject(SERVICES.SUBMISSION)
    private readonly submissionService: ClientProxy,
  ) {}

  @Get('live')
  checkHealth() {
    return firstValueFrom(
      this.submissionService
        .send(
          {
            cmd: SUBMISSIONS_PATTERNS.SUBMISSION_HEALTH_LIVE,
          },
          {},
        )
        .pipe(catchRpcException()),
    );
  }

  @Get('ready')
  checkReady() {
    return firstValueFrom(
      this.submissionService
        .send(
          {
            cmd: SUBMISSIONS_PATTERNS.SUBMISSION_HEALTH_READY,
          },
          {},
        )
        .pipe(catchRpcException()),
    );
  }
}
