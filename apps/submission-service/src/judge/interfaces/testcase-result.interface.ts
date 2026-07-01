import { SubmissionStatus } from 'apps/submission-service/generated/prisma';

export interface TestCaseResult {
  input: any;
  status: SubmissionStatus;
  actual: string;
  expected: any;
  runtimeMs?: number;
  stderr?: string;
}
