import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { JOBS, QUEUES } from '@app/libs/constants/queue.constants';
import { PrismaService } from '../prisma/prisma.service';
import { SubmissionStatus } from 'apps/submission-service/generated/prisma';
import { JudgeService } from '../judge/judge.service';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';

@Processor(QUEUES.SUBMISSION, {
  concurrency: JOBS.PROCESS_SUBMISSION.concurrency,
})
export class SubmissionProcessor extends WorkerHost {
  constructor(
    private readonly prisma: PrismaService,
    private readonly judgeService: JudgeService,
    @InjectPinoLogger(SubmissionProcessor.name)
    private readonly logger: PinoLogger,
  ) {
    super();
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    const { submissionId, requestId } = job.data;

    this.logger.info(
      { requestId, submissionId, jobId: job.id },
      'submission job completed',
    );
  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job, error: Error) {
    const { submissionId, requestId, contestId, email } = job.data;
    const logContext = {
      requestId,
      jobId: job.id,
      submissionId,
      contestId,
      email,
      error: error.message,
    };

    if (job.attemptsMade >= JOBS.PROCESS_SUBMISSION.maxAttempts) {
      this.logger.error(logContext, 'submission job failed');
      await this.prisma.submission.update({
        where: {
          id: submissionId,
        },
        data: {
          status: SubmissionStatus.SYSTEM_ERROR,
        },
      });
      this.logger.warn(logContext, 'submission marked as system error');
    }
  }

  async process(job: Job): Promise<any> {
    const { submissionId, contestId, userId, points, requestId, email } =
      job.data;

    this.logger.info(
      { requestId, jobId: job.id, submissionId, contestId, userId, email },
      'submission job received',
    );
    try {
      await this.judgeService.evaluateSubmission(
        submissionId,
        requestId,
        userId,
        email,
        contestId,
        points,
      );
      this.logger.info(
        { requestId, jobId: job.id, submissionId },
        'submission job finished',
      );
    } catch (error) {
      this.logger.error(
        { requestId, jobId: job.id, submissionId, error },
        'submission job processing threw',
      );

      throw new Error('Something went wrong!');
    }
  }
}
