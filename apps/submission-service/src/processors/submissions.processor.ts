import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { JOBS, QUEUES } from '@app/libs/constants/queue.constants';
import { PrismaService } from '../prisma/prisma.service';
import { SubmissionStatus } from 'apps/submission-service/generated/prisma';
import { JudgeService } from '../judge/judge.service';

@Processor(QUEUES.SUBMISSION, {
  concurrency: JOBS.PROCESS_SUBMISSION.concurrency,
})
export class SubmissionProcessor extends WorkerHost {
  constructor(
    private readonly prisma: PrismaService,
    private readonly judgeService: JudgeService,
  ) {
    super();
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    const submissionId = job.data.submissionId;
    console.log(`END ${submissionId}`, new Date().toISOString());
  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job, error: Error) {
    console.log(`Job ${job.id} failed`);
    console.log(error.message);

    const { submissionId } = job.data;
    if (job.attemptsMade >= JOBS.PROCESS_SUBMISSION.maxAttempts) {
      await this.prisma.submission.update({
        where: {
          id: submissionId,
        },
        data: {
          status: SubmissionStatus.SYSTEM_ERROR,
        },
      });
    }
  }

  async process(job: Job): Promise<any> {
    console.log(`Job received: ${job.id}`);

    const { submissionId, contestId, userId, points } = job.data;
    console.log(`START ${submissionId}`, new Date().toISOString());
    try {
      await this.judgeService.evaluateSubmission(
        submissionId,
        userId,
        contestId,
        points,
      );
      console.log(`Job finished: ${job.id}`);
    } catch (error) {
      console.log(error);

      throw new Error('Something went wrong!');
    }
  }
}
