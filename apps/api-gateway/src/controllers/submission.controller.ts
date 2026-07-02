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

@Controller('submissions')
export class SubmissionsController {
  constructor(private readonly submissionService: SubmissionService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMySubmissions(
    @GetCurrentUser() user: JwtPayload,
    @Query() searchDto: SearchDto,
  ): Promise<MySubmissionDto> {
    return this.submissionService.getMySubmissions(user, searchDto);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  getSubmission(@GetCurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.submissionService.getSubmission(user, id);
  }

  @Post(':slug/submit')
  @UseGuards(JwtAuthGuard)
  submit(
    @Param('slug') slug: string,
    @Body() submitDto: SubmitDto,
    @GetCurrentUser() user: JwtPayload,
  ) {
    return this.submissionService.submit(slug, submitDto, user);
  }
}
