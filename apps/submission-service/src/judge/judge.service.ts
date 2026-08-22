import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SandboxService } from '../sandbox/sandbox.service';
import { Language, Prisma, SubmissionStatus } from '../../generated/prisma';
import isEqual from 'lodash/isEqual';
import { TestCaseResult } from './interfaces/testcase-result.interface';
import { generateWrapper } from './templates';
import { RedisService } from '../redis/redis.service';
import { redisKeys } from '../redis/redis.keys';
import { calculateScore } from './utils/score-calculator';
import { SERVICES } from '@app/libs/constants/services';
import { ClientProxy } from '@nestjs/microservices';
import { Problem, TestCase } from '../types/problem.type';
import { firstValueFrom } from 'rxjs';
import { PROBLEMS_PATTERNS } from '@app/libs/constants/patterns';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { AsyncContextService } from '@app/libs/async-context/async-context.service';

@Injectable()
export class JudgeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sandboxService: SandboxService,
    private readonly redis: RedisService,
    @Inject(SERVICES.PROBLEM)
    private readonly problemService: ClientProxy,
    private readonly asyncContext: AsyncContextService,
    @InjectPinoLogger(JudgeService.name)
    private readonly logger: PinoLogger,
  ) {}

  private async updateScore(
    contestId: string,
    userId: string,
    problemId: string,
    newScore: number,
  ) {
    const leaderboardKey = redisKeys.contestLeaderboard(contestId);
    const userBestScoreKey = redisKeys.contestBestProblemScore(
      contestId,
      problemId,
      userId,
    );

    const existingScore = await this.redis.get(userBestScoreKey);

    const oldProblemBest = existingScore ? parseInt(existingScore) : 0;

    if (newScore > oldProblemBest) {
      const delta = newScore - oldProblemBest;

      // Update best problem score
      await this.redis.set(userBestScoreKey, newScore.toString());

      // Update total score in leaderboard
      await this.redis.zIncrBy(leaderboardKey, delta, userId);
    }
  }

  private async getProblem(problemId: string) {
    const requestId = this.asyncContext.get('requestId');
    try {
      this.logger.info({ problemId, requestId }, 'getting problem');
      const problem: Problem = await firstValueFrom(
        this.problemService.send<Problem, string>(
          { cmd: PROBLEMS_PATTERNS.GET_PROBLEM_BY_ID },
          problemId,
        ),
      );
      return problem;
    } catch (err) {
      this.logger.error(
        {
          problemId,
          requestId,
          error: err instanceof Error ? err.message : String(err),
        },
        'something went wrong while retreving problem',
      );
      throw new NotFoundException('Something went wrong');
    }
  }

  private async updateSubmission(
    submissionId: string,
    data: Prisma.SubmissionUpdateInput,
  ) {
    const requestId = this.asyncContext.get('requestId');
    const statusString =
      typeof data.status === 'object' && data.status !== null
        ? JSON.stringify(data.status)
        : String(data.status ?? '');
    this.logger.info(
      { submissionId, requestId },
      `updating submission to status ${statusString}`,
    );
    await this.prisma.submission.update({
      where: {
        id: submissionId,
      },
      data,
    });
  }

  private async runTestCase(
    testCase: TestCase,
    code: string,
    functionName: string,
    language: Language,
  ): Promise<TestCaseResult> {
    const requestId = this.asyncContext.get('requestId');
    const start = Date.now();
    const finalCode = generateWrapper(
      language,
      code,
      functionName,
      testCase.input,
    );

    this.logger.info({ requestId }, 'running code in sandbox');
    const { stderr, stdout, exitCode } = await this.sandboxService.executeCode(
      finalCode,
      language,
    );

    const runtimeMs = Date.now() - start;

    let actual: unknown;
    try {
      actual = JSON.parse(stdout) as unknown;
      this.logger.debug(
        {
          requestId,
          actual: actual as object,
        },
        'parsed sandbox output',
      );
    } catch (error) {
      this.logger.error(
        {
          requestId,
          error: error instanceof Error ? error.message : String(error),
        },
        'failed to parse sandbox output',
      );
      return {
        input: testCase.input,
        status: SubmissionStatus.WRONG_ANSWER,
        actual: stdout,
        expected: testCase.expected,
        runtimeMs,
        stderr: 'Invalid JSON output',
      };
    }

    const expected = testCase.expected;

    if (exitCode !== 0) {
      this.logger.error(
        {
          requestId,
          exitCode,
          stderr,
        },
        'sandbox execution failed',
      );
      return {
        input: testCase.input,
        status: SubmissionStatus.RUNTIME_ERROR,
        actual,
        expected,
        runtimeMs,
        stderr,
      };
    }

    if (!isEqual(actual, expected)) {
      this.logger.error(
        {
          requestId,
          actual: actual as object,
          expected: expected as object,
        },
        'sandbox output mismatch',
      );
      return {
        input: testCase.input,
        status: SubmissionStatus.WRONG_ANSWER,
        actual,
        expected,
        runtimeMs,
        stderr,
      };
    }

    this.logger.info(
      {
        requestId,
      },
      'sandbox output matched',
    );
    return {
      input: testCase.input,
      status: SubmissionStatus.ACCEPTED,
      actual,
      expected,
      runtimeMs,
    };
  }

  private async checkOutput(
    submissionId: string,
    testCases: TestCase[],
    code: string,
    language: Language,
    functionName: string,
    userId: string,
    problemId: string,
    contestId?: string,
    points?: number,
  ) {
    const requestId = this.asyncContext.get('requestId');
    const totalTests = testCases.length;
    const judgeResults: TestCaseResult[] = [];
    let totalRunTimeMs = 0;

    this.logger.info(
      { submissionId, requestId, tests: totalTests },
      'running test cases',
    );
    for (let i = 0; i < totalTests; i++) {
      const result = await this.runTestCase(
        testCases[i],
        code,
        functionName,
        language,
      );
      if (
        !testCases[i].isHidden ||
        result.status !== SubmissionStatus.ACCEPTED
      ) {
        judgeResults.push(result);
      }
      totalRunTimeMs += result.runtimeMs ?? 0;

      if (result.status !== SubmissionStatus.ACCEPTED) {
        this.logger.error(
          {
            requestId,
            testIndex: i,
            status: result.status,
          },
          'test case failed',
        );
        if (contestId && points) {
          const score = calculateScore(totalTests, i, points);
          await this.updateScore(contestId, userId, problemId, score);
        }
        await this.updateSubmission(submissionId, {
          status: result.status,
          passedTests: i,
          totalTests,
          judgeResult: {
            testCases: judgeResults as unknown as Prisma.InputJsonValue,
          },
          runtimeMs: totalRunTimeMs,
        });
        return;
      }
    }

    if (contestId && points) {
      const score = calculateScore(totalTests, totalTests, points);
      await this.updateScore(contestId, userId, problemId, score);
    }

    await this.updateSubmission(submissionId, {
      status: SubmissionStatus.ACCEPTED,
      totalTests,
      passedTests: totalTests,
      judgeResult: {
        testCases: judgeResults as unknown as Prisma.InputJsonValue,
      },
      runtimeMs: totalRunTimeMs,
    });
  }

  async evaluateSubmission(
    submissionId: string,
    userId: string,
    email: string,
    contestId?: string,
    points?: number,
  ) {
    const requestId = this.asyncContext.get('requestId');
    this.logger.info(
      {
        requestId,
        submissionId,
        email,
      },
      'getting submission',
    );
    const submission = await this.prisma.submission.findUnique({
      where: {
        id: submissionId,
      },
    });

    if (!submission) {
      this.logger.error({ requestId, submissionId }, 'submission not found');
      throw new NotFoundException('Submission not found');
    }

    await this.updateSubmission(submissionId, {
      status: SubmissionStatus.RUNNING,
    });

    const problem = await this.getProblem(submission.problemId);

    await this.checkOutput(
      submissionId,
      problem.testCases,
      submission.code,
      submission.language,
      problem.functionName,
      userId,
      submission.problemId,
      contestId,
      points,
    );
  }
}
