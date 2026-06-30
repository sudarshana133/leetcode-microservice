import { SERVICES } from '@app/libs/constants/services';
import {
  Body,
  Controller,
  Delete,
  Inject,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Roles } from '../decorators/roles.decorator';
import { Role } from '../types/jwtPaylod.type';
import { JwtAuthGuard } from '../guards/accessToken.guard';
import { RoleGuard } from '../guards/roles.guard';
import { UpdateTestCaseDto } from '../dto/testcase-dto/update-testcase.dto';
import { firstValueFrom } from 'rxjs';
import { PROBLEMS_PATTERNS } from '@app/libs/constants/patterns';
import { catchRpcException } from '../common/operators/catch-rpc-exception.operator';

@Controller('testcases')
export class TestCaseController {
  constructor(
    @Inject(SERVICES.PROBLEM)
    private readonly problemService: ClientProxy,
  ) {}

  @Patch(':id')
  @Roles(Role.ADMIN)
  @UseGuards(JwtAuthGuard, RoleGuard)
  updateTestCase(
    @Param('id') id: string,
    @Body() updateTestCaseDto: UpdateTestCaseDto,
  ) {
    return firstValueFrom(
      this.problemService
        .send(
          { cmd: PROBLEMS_PATTERNS.UPDATE_TESTCASE },
          { id, data: updateTestCaseDto },
        )
        .pipe(catchRpcException()),
    );
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @UseGuards(JwtAuthGuard, RoleGuard)
  deleteTestCase(@Param('id') id: string) {
    return firstValueFrom(
      this.problemService
        .send({ cmd: PROBLEMS_PATTERNS.DELETE_TESTCASE }, id)
        .pipe(catchRpcException()),
    );
  }
}
