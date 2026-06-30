import {
  ForbiddenException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SearchDto } from './dto/search-dto';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from './prisma/prisma.service';
import { JwtPayload, Role } from './types/jwtPayload.types';
import { RpcException } from '@nestjs/microservices';

@Injectable()
export class SubmissionsService {
  constructor(private readonly prisma: PrismaService) {}

  async getMySubmissions(user: JwtPayload, searchDto: SearchDto) {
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
          },
        }),
        this.prisma.submission.count({ where }),
      ]);

      return {
        data: submission,
        meta: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (err: any) {
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: err?.message || 'Submission not found',
      });
    }
  }

  async getSubmission(user: JwtPayload, submissionId: string) {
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
      },
    });

    if (!submission) {
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Submission not found',
      });
    }

    const isOwner = submission.userId === user.sub;
    const isAdmin = user.role === Role.ADMIN;
    if (!isOwner && !isAdmin) {
      throw new ForbiddenException();
    }
    const { userId, ...result } = submission;
    return result;
  }
}
