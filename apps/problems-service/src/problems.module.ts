import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import config from './config';
import { ProblemsService } from './problems.service';
import { PrismaModule } from './prisma/prisma.module';
import { ProblemController } from './problems.controller';
import { TagsController } from './tags.controller';
import { TagsService } from './tags.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [config],
      isGlobal: true,
      envFilePath: 'apps/problems-service/.env',
    }),
    PrismaModule,
  ],
  controllers: [ProblemController, TagsController],
  providers: [ProblemsService, TagsService],
})
export class ProblemsServiceModule {}
