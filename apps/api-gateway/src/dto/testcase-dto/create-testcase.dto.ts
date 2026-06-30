import { IsBoolean, IsDefined } from 'class-validator';

export class CreateTestCaseDto {
  @IsDefined()
  input: any;

  @IsDefined()
  expected: any;

  @IsBoolean()
  isHidden: boolean;
}
