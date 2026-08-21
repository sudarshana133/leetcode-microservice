import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { SERVICES } from '@app/libs/constants/services';
import {
  PROBLEMS_PATTERNS,
  SUBMISSIONS_PATTERNS,
} from '@app/libs/constants/patterns';
import { catchRpcException } from '../common/operators/catch-rpc-exception.operator';
import type { JwtPayload } from '../types/jwtPaylod.type';
import { SearchDto } from '../dto/submission-dto/search.dto';
import { SubmitDto } from '../dto/submission-dto/submit.dto';
import { Problem } from '../types/problem.type';
import { Submission, SubmissionBase } from '../types/submission.type';
import {
  MySubmissionDto,
  MySubmissionMicroserviceDto,
} from '../dto/submission-dto/submission.dto';

@Injectable()
export class SubmissionService {
  constructor(
    @Inject(SERVICES.SUBMISSION)
    private readonly submissionClient: ClientProxy,

    @Inject(SERVICES.PROBLEM)
    private readonly problemClient: ClientProxy,

    @InjectPinoLogger(SubmissionService.name)
    private readonly logger: PinoLogger,
  ) {}

  private async buildProblemMap(
    submissions: SubmissionBase[],
  ): Promise<Map<string, Problem>> {
    if (submissions.length === 0) {
      return new Map();
    }

    const problemIds = [
      ...new Set(submissions.map((submission) => submission.problemId)),
    ];

    const problems = await this.getProblemByIds(problemIds);

    const problemMap = new Map(
      problems.map((problem) => [problem.id, problem]),
    );

    return problemMap;
  }

  async getMySubmissions(
    user: JwtPayload,
    searchDto: SearchDto,
    requestId?: string,
  ): Promise<MySubmissionDto> {
    const { problemSlug } = searchDto;

    this.logger.info(
      {
        requestId,
        user: user.username,
        searchDto,
      },
      'getMySubmissions started',
    );

    let problemId: string | undefined;

    if (problemSlug) {
      this.logger.debug(
        {
          requestId,
          problemSlug,
        },
        'Resolving problem slug for getMySubmissions',
      );

      const problem = await this.getProblemBySlug(problemSlug);

      problemId = problem.id;

      this.logger.debug(
        {
          requestId,
          problemSlug,
          problemId,
        },
        'Resolved problem slug for getMySubmissions',
      );
    }

    const updatedSearchDto = {
      ...searchDto,
      problemId,
    };

    const res = await firstValueFrom<MySubmissionMicroserviceDto>(
      this.submissionClient
        .send<MySubmissionMicroserviceDto>(
          {
            cmd: SUBMISSIONS_PATTERNS.GET_MY_SUBMISSIONS,
          },
          {
            user,
            searchDto: updatedSearchDto,
            requestId,
          },
        )
        .pipe(catchRpcException()),
    );

    this.logger.info(
      {
        requestId,
        total: res.meta.total,
        returned: res.data.length,
      },
      'getMySubmissions fetched submissions',
    );

    const problemMap = await this.buildProblemMap(res.data);

    const data: Submission[] = res.data.map((submission) => {
      const { problemId, ...rest } = submission;

      return {
        ...rest,
        problem: problemMap.get(problemId)!,
      };
    });

    this.logger.info(
      {
        requestId,
        returned: data.length,
      },
      'getMySubmissions completed',
    );

    return {
      data,
      meta: res.meta,
    };
  }

  async getSubmission(
    user: JwtPayload,
    submissionId: string,
    requestId?: string,
  ): Promise<Submission> {
    const res = await firstValueFrom<SubmissionBase>(
      this.submissionClient
        .send<SubmissionBase>(
          {
            cmd: SUBMISSIONS_PATTERNS.GET_SUBMISSION,
          },
          {
            user,
            submissionId,
            requestId,
          },
        )
        .pipe(catchRpcException()),
    );
    const problem = await this.getProblemById(res.problemId);

    return {
      ...res,
      problem,
    };
  }

  submit(
    slug: string,
    submitDto: SubmitDto,
    user: JwtPayload,
    requestId?: string,
  ) {
    return firstValueFrom(
      this.submissionClient
        .send(
          {
            cmd: SUBMISSIONS_PATTERNS.SUBMIT,
          },
          {
            slug,
            submitDto,
            user,
            requestId,
          },
        )
        .pipe(catchRpcException()),
    );
  }

  private getProblemBySlug(slug: string) {
    return firstValueFrom<Problem>(
      this.problemClient
        .send<Problem>(
          {
            cmd: PROBLEMS_PATTERNS.GET_PROBLEM,
          },
          slug,
        )
        .pipe(catchRpcException()),
    );
  }

  private getProblemByIds(ids: string[]) {
    return firstValueFrom<Problem[]>(
      this.problemClient
        .send<Problem[]>(
          {
            cmd: PROBLEMS_PATTERNS.GET_PROBLEM_BY_IDS,
          },
          ids,
        )
        .pipe(catchRpcException()),
    );
  }

  private getProblemById(id: string) {
    return firstValueFrom<Problem>(
      this.problemClient
        .send<Problem>(
          {
            cmd: PROBLEMS_PATTERNS.GET_PROBLEM_BY_ID,
          },
          id,
        )
        .pipe(catchRpcException()),
    );
  }
}
