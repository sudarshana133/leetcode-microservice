import { PROBLEMS_PATTERNS } from '@app/libs/constants/patterns';
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CreateProblemDto } from '../dto/create-problem.dto';
import { ProblemsService } from '../services/problems.service';
import { GetProblemsQueryDto } from '../dto/get-problems-query.dto';
import { UpdateProblemDto } from '../dto/update-problem.dto';
import { CreateTestCaseDto } from '../dto/create-testcase.dto';
import { UpdateTestCaseDto } from '../dto/update-testcase.dto';

@Controller()
export class ProblemController {
  constructor(private readonly problemService: ProblemsService) {}

  @MessagePattern({ cmd: PROBLEMS_PATTERNS.CREATE_PROBLEM })
  async createProblem(@Payload() data: CreateProblemDto) {
    return await this.problemService.createProblem(data);
  }

  @MessagePattern({ cmd: PROBLEMS_PATTERNS.GET_PROBLEMS })
  async getProblems(@Payload() data: GetProblemsQueryDto) {
    return await this.problemService.getProblems(data);
  }

  @MessagePattern({ cmd: PROBLEMS_PATTERNS.UPDATE_PROBLEM })
  async updateProblem(
    @Payload() payload: { slug: string; data: UpdateProblemDto },
  ) {
    const { slug, data } = payload;
    return await this.problemService.updateProblem(slug, data);
  }

  @MessagePattern({ cmd: PROBLEMS_PATTERNS.GET_PROBLEM })
  async getProblem(@Payload() slug: string) {
    return await this.problemService.getProblem(slug);
  }

  @MessagePattern({ cmd: PROBLEMS_PATTERNS.DELETE_PROBLEM })
  async deleteProblem(@Payload() slug: string) {
    return await this.problemService.deleteProblem(slug);
  }

  @MessagePattern({ cmd: PROBLEMS_PATTERNS.CREATE_TESTCASE })
  async createTestCase(
    @Payload() payload: { slug: string; data: CreateTestCaseDto },
  ) {
    const { slug, data } = payload;
    return await this.problemService.createTestCase(data, slug);
  }

  @MessagePattern({ cmd: PROBLEMS_PATTERNS.GET_TESTCASES })
  async getTestCases(@Payload() slug: string) {
    return await this.problemService.getTestCases(slug);
  }

  @MessagePattern({ cmd: PROBLEMS_PATTERNS.BULK_CREATE_TESTCASES })
  async bulkCreateTestCases(
    @Payload() payload: { slug: string; testCases: CreateTestCaseDto[] },
  ) {
    const { slug, testCases } = payload;
    return await this.problemService.bulkCreateTestCases(slug, testCases);
  }

  @MessagePattern({ cmd: PROBLEMS_PATTERNS.UPDATE_TESTCASE })
  async updateTestCase(
    @Payload() payload: { id: string; data: UpdateTestCaseDto },
  ) {
    const { id, data } = payload;
    return await this.problemService.updateTestCase(id, data);
  }

  @MessagePattern({ cmd: PROBLEMS_PATTERNS.DELETE_TESTCASE })
  async deleteTestCase(@Payload() id: string) {
    return await this.problemService.deleteTestCase(id);
  }

  @MessagePattern({ cmd: PROBLEMS_PATTERNS.GET_PROBLEM_BY_ID })
  async getProblemById(@Payload() id: string) {
    return await this.problemService.getProblemById(id);
  }

  @MessagePattern({ cmd: PROBLEMS_PATTERNS.GET_PROBLEM_BY_IDS })
  async getProblemByIds(@Payload() ids: string[]) {
    return await this.problemService.getProblemByIds(ids);
  }
}
