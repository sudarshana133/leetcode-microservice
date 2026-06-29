import {
  IsArray,
  IsEnum,
  IsString,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { StarterCode } from './starter-code.dto';
import { Type } from 'class-transformer';
import { Difficulty } from 'apps/problems-service/generated/prisma';

export class CreateProblemDto {
  @ApiProperty()
  @IsString()
  @MinLength(5)
  title: string;

  @ApiProperty()
  @IsString()
  @MinLength(20)
  description: string;

  @ApiProperty({ enum: ['EASY', 'MEDIUM', 'HARD'] })
  @IsEnum(Difficulty)
  difficulty: Difficulty;

  @ApiProperty()
  @IsString()
  slug: string;

  @ApiProperty()
  @IsArray()
  @IsString({ each: true })
  tagSlugs: string[];

  @ApiProperty({
    type: StarterCode,
  })
  @ValidateNested()
  @Type(() => StarterCode)
  starterCodes: StarterCode;

  @ApiProperty()
  @IsString()
  @MinLength(3)
  functionName: string;
}
