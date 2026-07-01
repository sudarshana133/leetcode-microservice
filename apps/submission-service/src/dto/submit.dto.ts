import { Language } from 'apps/submission-service/generated/prisma';
import { IsEnum, IsString, MinLength } from 'class-validator';

export class SubmitDto {
  @IsString()
  @MinLength(3)
  code: string;

  @IsEnum(Language)
  language: Language;
}
