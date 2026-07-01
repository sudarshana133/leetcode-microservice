export const QUEUES = {
  SUBMISSION: 'submission-queue',
};

export const JOBS = {
  PROCESS_SUBMISSION: {
    name: 'process-submission',
    backoffType: 'exponential',
    delay: 2000,
    maxAttempts: 3,
    concurrency: 5,
  },
};
