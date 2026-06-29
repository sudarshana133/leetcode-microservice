import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class StarterCode {
  @ApiPropertyOptional()
  @IsOptional()
  PYTHON?: string;

  @ApiPropertyOptional()
  @IsOptional()
  JAVASCRIPT?: string;
}
