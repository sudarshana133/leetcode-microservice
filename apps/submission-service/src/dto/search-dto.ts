import {
  Language,
  SubmissionStatus,
} from 'apps/submission-service/generated/prisma';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';

export class SearchDto {
  @IsOptional()
  @IsInt()
  @Transform(({ value }) => {
    return Number(value);
  })
  @Min(1)
  page: number;

  @IsOptional()
  @IsInt()
  @Transform(({ value }) => {
    return Number(value);
  })
  @Min(1)
  @Max(100)
  limit: number;

  @IsOptional()
  @IsEnum(SubmissionStatus)
  status: SubmissionStatus;

  @IsOptional()
  @IsEnum(Language)
  language: Language;

  @IsOptional()
  @IsString()
  @MinLength(3)
  problemId: string;
}
