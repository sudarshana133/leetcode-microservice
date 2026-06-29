import { Language } from 'apps/problems-service/generated/prisma';
import { IsEnum, IsString, MinLength } from 'class-validator';

export class SubmitDto {
  @IsString()
  @MinLength(3)
  code: string;

  @IsEnum(Language)
  language: Language;
}
