import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { SearchDto } from '../dto/search-dto';
import { Prisma, SubmissionStatus } from '../../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { JwtPayload, Role } from '../types/jwtPayload.types';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { SubmitDto } from '../dto/submit.dto';
import { SERVICES } from '@app/libs/constants/services';
import { firstValueFrom } from 'rxjs';
import { PROBLEMS_PATTERNS } from '@app/libs/constants/patterns';
import { Problem } from '../types/problem.type';
import { QueueService } from '@app/libs/queue/queue.service';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { AsyncContextService } from '@app/libs/async-context/async-context.service';

@Injectable()
export class SubmissionsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(SERVICES.PROBLEM)
    private readonly problemService: ClientProxy,
    private readonly queueService: QueueService,
    @InjectPinoLogger(SubmissionsService.name)
    private readonly logger: PinoLogger,
    private readonly asyncContext: AsyncContextService,
  ) {}

  async getMySubmissions(user: JwtPayload, searchDto: SearchDto) {
    const requestId = this.asyncContext.get('requestId');
    this.logger.info(
      {
        requestId,
        email: user.email,
        searchDto,
      },
      'Getting submission started',
    );

    try {
      const { page = 1, limit = 10, status, language, problemId } = searchDto;

      const skip = (page - 1) * limit;
      const where: Prisma.SubmissionWhereInput = {};

      if (status) {
        where.status = status;
      }
      if (language) {
        where.language = language;
      }
      if (problemId) {
        where.problemId = problemId;
      }
      where.userId = user.sub;

      const [submission, total] = await Promise.all([
        this.prisma.submission.findMany({
          where,
          skip,
          take: limit,
          orderBy: {
            createdAt: 'desc',
          },
          select: {
            id: true,
            status: true,
            language: true,
            runtimeMs: true,
            memoryKb: true,
            createdAt: true,
            stderr: true,
            stdout: true,
            exitCode: true,
            passedTests: true,
            totalTests: true,
            judgeResult: true,
            problemId: true,
          },
        }),
        this.prisma.submission.count({ where }),
      ]);

      this.logger.info(
        {
          requestId,
          email: user.email,
          total,
        },
        'Get My submissiions completed',
      );

      return {
        data: submission,
        meta: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (err: unknown) {
      this.logger.error(
        {
          requestId,
          error: err,
        },
        'Get My submissions failed',
      );
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Something went wrong',
      });
    }
  }

  async getSubmission(user: JwtPayload, submissionId: string) {
    const requestId = this.asyncContext.get('requestId');
    this.logger.info(
      {
        requestId,
        submissionId,
        email: user.email,
      },
      'Getting submission started',
    );
    const submission = await this.prisma.submission.findUnique({
      where: {
        id: submissionId,
      },
      select: {
        id: true,
        code: true,
        language: true,
        status: true,
        runtimeMs: true,
        memoryKb: true,
        createdAt: true,
        stderr: true,
        stdout: true,
        exitCode: true,
        passedTests: true,
        totalTests: true,
        judgeResult: true,
        userId: true,
        problemId: true,
      },
    });

    if (!submission) {
      this.logger.error(
        {
          requestId,
          submissionId,
        },
        'submission not found',
      );
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Submission not found',
      });
    }

    const isOwner = submission.userId === user.sub;
    const isAdmin = user.role === Role.ADMIN;
    if (!isOwner && !isAdmin) {
      this.logger.error(
        {
          requestId,
          submissionId,
        },
        'Forbidden',
      );
      throw new RpcException({
        statusCode: HttpStatus.FORBIDDEN,
        message: 'Forbidden',
      });
    }
    const result = { ...submission };
    delete (result as { userId?: string }).userId;
    this.logger.info(
      {
        requestId,
        submissionId,
      },
      'submission retrieved successfully',
    );
    return result;
  }

  async submit(slug: string, submitDto: SubmitDto, user: JwtPayload) {
    const requestId = this.asyncContext.get('requestId');

    const { code, language } = submitDto;

    this.logger.info(
      {
        requestId,
      },
      'submitting code started',
    );
    const foundProblem: Problem = await firstValueFrom(
      this.problemService.send({ cmd: PROBLEMS_PATTERNS.GET_PROBLEM }, slug),
    );

    if (!foundProblem) {
      this.logger.error(
        {
          requestId,
        },
        'problem not found',
      );
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Problem not found',
      });
    }

    const submission = await this.prisma.submission.create({
      data: {
        code,
        language,
        userId: user.sub,
        problemId: foundProblem.id,
        status: SubmissionStatus.PENDING,
      },
    });

    this.logger.info(
      {
        requestId,
        submissionId: submission.id,
      },
      'submission created',
    );
    await this.queueService.addSubmissionJob({
      submissionId: submission.id,
      code,
      language,
      userId: user.sub,
      email: user.email,
      requestId,
    });
    return submission;
  }
}
