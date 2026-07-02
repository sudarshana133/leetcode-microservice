import { Language, SubmissionStatus } from '../dto/submission-dto/search.dto';
import { Problem } from './problem.type';

export interface SubmissionBase {
  id: string;
  status: SubmissionStatus;
  language: Language;
  runtimeMs: number;
  memoryKb: number;
  createdAt: string;
  stderr: string | null;
  stdout: string | null;
  exitCode: number | null;
  passedTests: number;
  totalTests: number;
  judgeResult: any;
  problemId: string;
}

export interface Submission extends Omit<SubmissionBase, 'problemId'> {
  problem: Problem;
}
