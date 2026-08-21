import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../guards/accessToken.guard';
import { GetCurrentUser } from '../decorators/get-current-user.decorator';

import type { JwtPayload } from '../types/jwtPaylod.type';

import { SearchDto } from '../dto/submission-dto/search.dto';
import { SubmitDto } from '../dto/submission-dto/submit.dto';
import { MySubmissionDto } from '../dto/submission-dto/submission.dto';

import { SubmissionService } from '../services/submission.service';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { SubmissionController } from 'apps/submission-service/src/submission.controller';
import { AsyncContextService } from '@app/libs/async-context/async-context.service';

@Controller('submissions')
export class SubmissionsController {
  constructor(
    private readonly submissionService: SubmissionService,
    @InjectPinoLogger(SubmissionController.name)
    private readonly logger: PinoLogger,
    private readonly asyncContext: AsyncContextService,
  ) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMySubmissions(
    @GetCurrentUser() user: JwtPayload,
    @Query() searchDto: SearchDto,
  ): Promise<MySubmissionDto> {
    const requestId = this.asyncContext.get('requestId');

    this.logger.info(
      {
        requestId,
        message: 'getMySubmissions',
        user: user.username,
      },
      'getMySubmissions request',
    );
    return this.submissionService.getMySubmissions(user, searchDto, requestId);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  getSubmission(@GetCurrentUser() user: JwtPayload, @Param('id') id: string) {
    const requestId = this.asyncContext.get('requestId');
    this.logger.info(
      {
        requestId,
        message: 'getSubmission',
      },
      'getSubmission request',
    );
    return this.submissionService.getSubmission(user, id, requestId);
  }

  @Post(':slug/submit')
  @UseGuards(JwtAuthGuard)
  submit(
    @Param('slug') slug: string,
    @Body() submitDto: SubmitDto,
    @GetCurrentUser() user: JwtPayload,
  ) {
    const requestId = this.asyncContext.get('requestId');
    this.logger.info(
      {
        requestId,
        message: 'submit',
      },
      'submit request',
    );
    return this.submissionService.submit(slug, submitDto, user, requestId);
  }
}
