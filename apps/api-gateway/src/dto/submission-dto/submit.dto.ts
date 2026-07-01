import { IsEnum, IsString, MinLength } from 'class-validator';
import { Language } from './search-dto';

export class SubmitDto {
  @IsString()
  @MinLength(3)
  code: string;

  @IsEnum(Language)
  language: Language;
}
