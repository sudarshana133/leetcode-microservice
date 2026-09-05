import {
  BadRequestException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateProblemDto } from '../dto/create-problem.dto';
import { UpdateProblemDto } from '../dto/update-problem.dto';
import { GetProblemsQueryDto } from '../dto/get-problems-query.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTestCaseDto } from '../dto/create-testcase.dto';
import { Prisma } from '../../generated/prisma';
import { RpcException } from '@nestjs/microservices';
import { UpdateTestCaseDto } from '../dto/update-testcase.dto';

@Injectable()
export class ProblemsService {
  constructor(private readonly prisma: PrismaService) {}

  async createProblem(createProblemDto: CreateProblemDto) {
    const findSlug = await this.prisma.problem.findUnique({
      where: {
        slug: createProblemDto.slug,
      },
    });
    if (findSlug) {
      throw new RpcException({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Slug already exists',
      });
    }
    const { tagSlugs, starterCodes, ...rest } = createProblemDto;

    if (tagSlugs?.length) {
      const foundTags = await this.prisma.tag.findMany({
        where: {
          slug: {
            in: tagSlugs,
          },
        },
      });
      if (foundTags.length !== tagSlugs.length) {
        throw new RpcException({
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'One or more tags are invalid',
        });
      }
    }

    const createdProblem = await this.prisma.problem.create({
      data: {
        ...rest,
        starterCodes: starterCodes as unknown as Prisma.InputJsonValue,
        tags: {
          connect: tagSlugs?.map((slug) => ({ slug })),
        },
      },
      include: {
        tags: true,
      },
    });
    return createdProblem;
  }

  async getProblems(query: GetProblemsQueryDto) {
    const { page = 1, limit = 10, difficulty, search, tag } = query;

    const skip = (page - 1) * limit;
    const where: Prisma.ProblemWhereInput = {};

    if (difficulty) {
      where.difficulty = difficulty;
    }

    if (search) {
      where.OR = [
        {
          title: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          description: {
            contains: search,
            mode: 'insensitive',
          },
        },
      ];
    }

    if (tag?.length) {
      where.tags = {
        some: {
          slug: {
            in: tag,
          },
        },
      };
    }

    const problems = await this.prisma.problem.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        tags: true,
        testCases: {
          where: {
            isHidden: false,
          },
        },
      },
    });

    const totalProblems = await this.prisma.problem.count({
      where,
    });

    return {
      currentPage: page,
      totalPages: Math.ceil(totalProblems / limit),
      totalProblems,
      limit,
      problems,
    };
  }

  async updateProblem(slug: string, updateProblemDto: UpdateProblemDto) {
    const foundProblem = await this.prisma.problem.findUnique({
      where: {
        slug,
      },
    });
    if (!foundProblem) {
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Problem not found',
      });
    }
    const { tagSlugs, starterCodes, ...rest } = updateProblemDto;

    if (tagSlugs?.length) {
      const foundTags = await this.prisma.tag.findMany({
        where: {
          slug: {
            in: tagSlugs,
          },
        },
      });
      if (foundTags.length !== tagSlugs.length) {
        throw new RpcException({
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'One or more tags are invalid',
        });
      }
    }

    await this.prisma.problem.update({
      where: {
        slug,
      },
      data: {
        ...rest,
        starterCodes: starterCodes as unknown as Prisma.InputJsonValue,
        ...(tagSlugs && {
          tags: {
            set: tagSlugs.map((slug) => ({ slug })),
          },
        }),
      },
      include: {
        tags: true,
      },
    });
    return {
      message: 'Problem updated',
    };
  }

  async getProblem(slug: string) {
    const problem = await this.prisma.problem.findUnique({
      where: {
        slug,
      },
      include: {
        tags: true,
        testCases: {
          where: {
            isHidden: false,
          },
        },
      },
    });
    if (!problem) {
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Problem not found',
      });
    }
    return problem;
  }

  async deleteProblem(slug: string) {
    const foundProblem = await this.prisma.problem.findUnique({
      where: {
        slug,
      },
    });
    if (!foundProblem) {
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Problem not found',
      });
    }
    await this.prisma.problem.delete({
      where: {
        slug,
      },
    });
    return {
      message: 'Problem deleted successfully',
    };
  }

  async createTestCase(createTestCase: CreateTestCaseDto, slug: string) {
    const problem = await this.prisma.problem.findUnique({
      where: {
        slug,
      },
    });
    if (!problem) {
      throw new NotFoundException('Problem not found');
    }
    const { input, expected, isHidden } = createTestCase;
    const testCase = await this.prisma.testCase.create({
      data: {
        input: input as Prisma.InputJsonValue,
        expected: expected as Prisma.InputJsonValue,
        isHidden,
        problemId: problem.id,
      },
    });
    return {
      message: 'Created testcase',
      testCase,
    };
  }

  async getTestCases(slug: string) {
    const problem = await this.prisma.problem.findUnique({
      where: {
        slug,
      },
      include: {
        testCases: true,
      },
    });

    if (!problem) {
      throw new NotFoundException('Problem not found');
    }

    return {
      testCases: problem.testCases,
    };
  }

  async bulkCreateTestCases(slug: string, testCases: CreateTestCaseDto[]) {
    const problem = await this.prisma.problem.findUnique({
      where: {
        slug,
      },
    });

    if (!problem) {
      throw new NotFoundException('Problem not found');
    }
    if (!testCases?.length) {
      throw new BadRequestException('Test cases array cannot be empty');
    }
    const createdTestCases = await this.prisma.testCase.createMany({
      data: testCases.map((testCase) => ({
        input: testCase.input as Prisma.InputJsonValue,
        expected: testCase.expected as Prisma.InputJsonValue,
        isHidden: testCase.isHidden,
        problemId: problem.id,
      })),
    });

    return {
      message: `Created ${createdTestCases.count} testcases`,
    };
  }

  async updateTestCase(id: string, dto: UpdateTestCaseDto) {
    try {
      const updatedTestCase = await this.prisma.testCase.update({
        where: { id },
        data: dto,
      });

      return { updatedTestCase };
    } catch {
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Test case not found!',
      });
    }
  }

  async deleteTestCase(id: string) {
    try {
      await this.prisma.testCase.delete({
        where: { id },
      });

      return {
        message: 'Test case deleted successfully!',
      };
    } catch {
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Test case not found!',
      });
    }
  }

  async getProblemById(id: string) {
    try {
      const problem = await this.prisma.problem.findUnique({
        where: { id },
        include: {
          testCases: true,
        },
      });
      return problem;
    } catch {
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Problem not found!',
      });
    }
  }

  async getProblemByIds(ids: string[]) {
    try {
      const problems = await this.prisma.problem.findMany({
        where: { id: { in: ids } },
        include: {
          testCases: true,
          tags: true,
        },
      });
      return problems;
    } catch {
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Problems not found!',
      });
    }
  }
}
