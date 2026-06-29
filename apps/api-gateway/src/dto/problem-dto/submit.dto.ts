import { IsEnum, IsString, MinLength } from 'class-validator';

export enum Language {
  PYTHON,
  JAVASCRIPT,
}
export class SubmitDto {
  @IsString()
  @MinLength(3)
  code: string;

  @IsEnum(Language)
  language: Language;
}
