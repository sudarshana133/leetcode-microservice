import { IsBoolean, IsDefined } from 'class-validator';

export class CreateTestCaseDto {
  @IsDefined()
  input: unknown;

  @IsDefined()
  expected: unknown;

  @IsBoolean()
  isHidden: boolean;
}
