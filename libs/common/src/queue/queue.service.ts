import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { JOBS, QUEUES } from '../constants/queue.constants';

@Injectable()
export class QueueService {
  constructor(
    @InjectQueue(QUEUES.SUBMISSION)
    private readonly submissionQueue: Queue,
  ) {}

  async addSubmissionJob<T>(data: T) {
    const { name, maxAttempts, backoffType, delay } = JOBS.PROCESS_SUBMISSION;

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
