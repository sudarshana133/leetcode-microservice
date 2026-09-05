import { SUBMISSIONS_PATTERNS } from '@app/libs/constants/patterns';
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { SubmissionsService } from '../services/submission.service';
import { JwtPayload } from '../types/jwtPayload.types';
import { SearchDto } from '../dto/search-dto';
import { SubmitDto } from '../dto/submit.dto';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { AsyncContextService } from '@app/libs/async-context/async-context.service';

@Controller()
export class SubmissionController {
  constructor(
    private readonly submissionService: SubmissionsService,

    @InjectPinoLogger(SubmissionController.name)
    private readonly logger: PinoLogger,
    private readonly asyncContext: AsyncContextService,
  ) {}

  @MessagePattern({ cmd: SUBMISSIONS_PATTERNS.GET_MY_SUBMISSIONS })
  async getMySubmissions(
    @Payload()
    data: {
      user: JwtPayload;
      searchDto: SearchDto;
      requestId: string;
    },
  ) {
    const { user, searchDto, requestId } = data;

    return this.asyncContext.run(
      {
        requestId,
      },
      () => {
        this.logger.info(
          {
            requestId,
            email: user.email,
          },
          'Getting my submissions',
        );
        return this.submissionService.getMySubmissions(user, searchDto);
      },
    );
  }

  @MessagePattern({ cmd: SUBMISSIONS_PATTERNS.GET_SUBMISSION })
  async getSubmission(
    @Payload()
    data: {
      user: JwtPayload;
      submissionId: string;
      requestId?: string;
    },
  ) {
    const { user, submissionId, requestId } = data;

    return this.asyncContext.run(
      {
        requestId,
      },
      () => {
        this.logger.info(
          {
            requestId,
            submissionId,
            email: user.email,
          },
          'Getting submission by id',
        );
        return this.submissionService.getSubmission(user, submissionId);
      },
    );
  }

  @MessagePattern({ cmd: SUBMISSIONS_PATTERNS.SUBMIT })
  submit(
    @Payload()
    data: {
      slug: string;
      submitDto: SubmitDto;
      user: JwtPayload;
      requestId?: string;
    },
  ) {
    const { slug, submitDto, user, requestId } = data;
    return this.asyncContext.run(
      {
        requestId,
      },
      () => {
        this.logger.info(
          {
            requestId,
            slug,
            email: user.email,
          },
          'Submitting',
        );
        return this.submissionService.submit(slug, submitDto, user);
      },
    );
  }
}
