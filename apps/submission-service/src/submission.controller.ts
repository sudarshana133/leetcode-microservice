import { SUBMISSIONS_PATTERNS } from '@app/libs/constants/patterns';
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { SubmissionsService } from './submission.service';
import { JwtPayload } from './types/jwtPayload.types';
import { SearchDto } from './dto/search-dto';

@Controller()
export class SubmissionController {
  constructor(private readonly submissionService: SubmissionsService) {}

  @MessagePattern({ cmd: SUBMISSIONS_PATTERNS.GET_MY_SUBMISSIONS })
  async getMySubmissions(
    @Payload() data: { user: JwtPayload; searchDto: SearchDto },
  ) {
    const { user, searchDto } = data;

    const submissions = await this.submissionService.getMySubmissions(
      user,
      searchDto,
    );
    return submissions;
  }

  @MessagePattern({ cmd: SUBMISSIONS_PATTERNS.GET_SUBMISSION })
  async getSubmission(
    @Payload() data: { user: JwtPayload; submissionId: string },
  ) {
    const { user, submissionId } = data;
    const submission = await this.submissionService.getSubmission(
      user,
      submissionId,
    );
    return submission;
  }

  @MessagePattern({ cmd: SUBMISSIONS_PATTERNS.SUBMIT })
  async submit(
    @Payload() data: { slug: string; submitDto: any; user: JwtPayload },
  ) {
    const { slug, submitDto, user } = data;
    const submission = await this.submissionService.submit(
      slug,
      submitDto,
      user,
    );
    return submission;
  }
}
