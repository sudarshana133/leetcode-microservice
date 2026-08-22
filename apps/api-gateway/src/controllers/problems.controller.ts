import { SERVICES } from '@app/libs/constants/services';
import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Roles } from '../decorators/roles.decorator';
import { Role } from '../types/jwtPaylod.type';
import { JwtAuthGuard } from '../guards/accessToken.guard';
import { RoleGuard } from '../guards/roles.guard';
import { CreateProblemDto } from '../dto/problem-dto/create-problem.dto';
import { firstValueFrom } from 'rxjs';
import { PROBLEMS_PATTERNS } from '@app/libs/constants/patterns';
import { catchRpcException } from '../common/operators/catch-rpc-exception.operator';
import { GetProblemsQueryDto } from '../dto/problem-dto/get-problems-query.dto';
import { UpdateProblemDto } from '../dto/problem-dto/update-problem.dto';
import { CreateTestCaseDto } from '../dto/testcase-dto/create-testcase.dto';

@Controller('problems')
export class ProblemsController {
  constructor(
    @Inject(SERVICES.PROBLEM)
    private readonly problemService: ClientProxy,
  ) {}

  @Post()
  @Roles(Role.ADMIN)
  @UseGuards(JwtAuthGuard, RoleGuard)
  create(@Body() createProblemDto: CreateProblemDto) {
    return firstValueFrom(
      this.problemService
        .send({ cmd: PROBLEMS_PATTERNS.CREATE_PROBLEM }, createProblemDto)
        .pipe(catchRpcException()),
    );
  }

  @Get()
  getProblems(@Query() query: GetProblemsQueryDto) {
    return firstValueFrom(
      this.problemService
        .send({ cmd: PROBLEMS_PATTERNS.GET_PROBLEMS }, query)
        .pipe(catchRpcException()),
    );
  }

  @Patch(':slug')
  @Roles(Role.ADMIN)
  @UseGuards(JwtAuthGuard, RoleGuard)
  updateProblem(
    @Param('slug') slug: string,
    @Body() updateProblem: UpdateProblemDto,
  ) {
    return firstValueFrom(
      this.problemService
        .send<
          unknown,
          { slug: string; data: UpdateProblemDto }
        >({ cmd: PROBLEMS_PATTERNS.UPDATE_PROBLEM }, { slug, data: updateProblem })
        .pipe(catchRpcException()),
    );
  }

  @Get('/:slug')
  getProblem(@Param('slug') slug: string) {
    return firstValueFrom(
      this.problemService
        .send<unknown, string>({ cmd: PROBLEMS_PATTERNS.GET_PROBLEM }, slug)
        .pipe(catchRpcException()),
    );
  }

  @Delete('/:slug')
  @Roles(Role.ADMIN)
  @UseGuards(JwtAuthGuard, RoleGuard)
  deleteProblem(@Param('slug') slug: string) {
    return firstValueFrom(
      this.problemService
        .send({ cmd: PROBLEMS_PATTERNS.DELETE_PROBLEM }, slug)
        .pipe(catchRpcException()),
    );
  }

  @Post(':slug/testcases')
  @Roles(Role.ADMIN)
  @UseGuards(JwtAuthGuard, RoleGuard)
  createTestCase(
    @Body() testCase: CreateTestCaseDto,
    @Param('slug') slug: string,
  ) {
    return firstValueFrom(
      this.problemService
        .send(
          { cmd: PROBLEMS_PATTERNS.CREATE_TESTCASE },
          { slug, data: testCase },
        )
        .pipe(catchRpcException()),
    );
  }

  @Get(':slug/testcases')
  @Roles(Role.ADMIN)
  @UseGuards(JwtAuthGuard, RoleGuard)
  getTestCases(@Param('slug') slug: string) {
    return firstValueFrom(
      this.problemService
        .send({ cmd: PROBLEMS_PATTERNS.GET_TESTCASES }, slug)
        .pipe(catchRpcException()),
    );
  }

  @Post(':slug/testcases/bulk')
  @Roles(Role.ADMIN)
  @UseGuards(JwtAuthGuard, RoleGuard)
  bulkCreateTestCases(
    @Param('slug') slug: string,
    @Body() testCases: CreateTestCaseDto[],
  ) {
    return firstValueFrom(
      this.problemService
        .send(
          { cmd: PROBLEMS_PATTERNS.BULK_CREATE_TESTCASES },
          { slug, testCases },
        )
        .pipe(catchRpcException()),
    );
  }
}
