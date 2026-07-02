import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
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
  ) {}

  private async buildProblemMap(
    submissions: SubmissionBase[],
  ): Promise<Map<string, Problem>> {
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
  ): Promise<MySubmissionDto> {
    const { problemSlug } = searchDto;

    let problemId: string | undefined;

    if (problemSlug) {
      const problem = await this.getProblemBySlug(problemSlug);

      problemId = problem.id;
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
          },
        )
        .pipe(catchRpcException()),
    );

    const problemMap = await this.buildProblemMap(res.data);

    const data: Submission[] = res.data.map((submission) => {
      const { problemId, ...rest } = submission;

      return {
        ...rest,
        problem: problemMap.get(problemId)!,
      };
    });

    return {
      data,
      meta: res.meta,
    };
  }

  async getSubmission(
    user: JwtPayload,
    submissionId: string,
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

  submit(slug: string, submitDto: SubmitDto, user: JwtPayload) {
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
