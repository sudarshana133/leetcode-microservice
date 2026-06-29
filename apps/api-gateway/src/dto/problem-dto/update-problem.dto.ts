import { CreateProblemDto } from './create-problem.dto';
import { OmitType, PartialType } from '@nestjs/mapped-types';

export class UpdateProblemDto extends PartialType(
  OmitType(CreateProblemDto, ['slug'] as const),
) {}
