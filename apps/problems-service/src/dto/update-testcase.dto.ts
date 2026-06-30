import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateTestCaseDto {
  @IsOptional()
  @IsString()
  input: string;

  @IsOptional()
  @IsString()
  expected: string;

  @IsOptional()
  @IsBoolean()
  isHidden: boolean;
}
