import { SubmissionStatus } from 'apps/submission-service/generated/prisma';

export interface TestCaseResult {
  input: unknown;
  status: SubmissionStatus;
  actual: unknown;
  expected: unknown;
  runtimeMs?: number;
  stderr?: string;
}
