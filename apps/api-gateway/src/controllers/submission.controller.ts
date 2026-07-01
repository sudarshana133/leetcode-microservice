import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../guards/accessToken.guard';
import { GetCurrentUser } from '../decorators/get-current-user.decorator';
import type { JwtPayload } from '../types/jwtPaylod.type';
import { SearchDto } from '../dto/submission-dto/search-dto';
import { firstValueFrom } from 'rxjs';
import { SERVICES } from '@app/libs/constants/services';
import { ClientProxy } from '@nestjs/microservices';
import {
  PROBLEMS_PATTERNS,
  SUBMISSIONS_PATTERNS,
} from '@app/libs/constants/patterns';
import { catchRpcException } from '../common/operators/catch-rpc-exception.operator';
import { SubmitDto } from '../dto/submission-dto/submit.dto';

@Controller('submissions')
export class SubmissionsController {
  constructor(
    @Inject(SERVICES.SUBMISSION)
    private readonly submissionService: ClientProxy,

    @Inject(SERVICES.PROBLEM)
    private readonly problemService: ClientProxy,
  ) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMySubmissions(
    @GetCurrentUser() user: JwtPayload,
    @Query() searchDto: SearchDto,
  ) {
    const { problemSlug } = searchDto;

    // Find the problem by slug and get its id
    let problemId: string | undefined;
    if (problemSlug) {
      const problem = await firstValueFrom(
        this.problemService
          .send({ cmd: PROBLEMS_PATTERNS.GET_PROBLEM }, problemSlug)
          .pipe(catchRpcException()),
      );

      problemId = problem?.id as string;
    }

    const updateSearchDto = { ...searchDto, problemId };
    return firstValueFrom(
      this.submissionService
        .send(
          { cmd: SUBMISSIONS_PATTERNS.GET_MY_SUBMISSIONS },
          {
            user,
            searchDto: updateSearchDto,
          },
        )
        .pipe(catchRpcException()),
    );
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  getSubmission(@GetCurrentUser() user: JwtPayload, @Param('id') id: string) {
    return firstValueFrom(
      this.submissionService
        .send(
          { cmd: SUBMISSIONS_PATTERNS.GET_SUBMISSION },
          {
            user,
            submissionId: id,
          },
        )
        .pipe(catchRpcException()),
    );
  }

  @Post(':slug/submit')
  @UseGuards(JwtAuthGuard)
  submit(
    @Param('slug') slug: string,
    @Body() submitDto: SubmitDto,
    @GetCurrentUser() user: JwtPayload,
  ) {
    return firstValueFrom(
      this.submissionService
        .send(
          { cmd: SUBMISSIONS_PATTERNS.SUBMIT },
          {
            slug,
            submitDto,
            user,
          },
        )
        .pipe(catchRpcException()),
    );
  }
}
