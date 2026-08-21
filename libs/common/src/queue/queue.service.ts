import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { JOBS, QUEUES } from '../constants/queue.constants';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';

type SubmissionJobData = {
  requestId?: string;
  email?: string;
};

@Injectable()
export class QueueService {
  constructor(
    @InjectQueue(QUEUES.SUBMISSION)
    private readonly submissionQueue: Queue,
    @InjectPinoLogger(QueueService.name)
    private readonly logger: PinoLogger,
  ) {}

  async addSubmissionJob<T extends SubmissionJobData>(data: T) {
    const { name, maxAttempts, backoffType, delay } = JOBS.PROCESS_SUBMISSION;

    this.logger.info(
      {
        requestId: data?.requestId,
        email: data?.email,
      },
      'Adding submission job',
    );
    const job = await this.submissionQueue.add(name, data, {
      attempts: maxAttempts,
      backoff: {
        type: backoffType,
        delay,
      },
      removeOnComplete: 100,
      removeOnFail: 500,
    });
    return job;
  }
}
