import { Submission, SubmissionBase } from '../../types/submission.type';

export interface MySubmissionMicroserviceDto {
  data: SubmissionBase[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface MySubmissionDto {
  data: Submission[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
