import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import config from './config';
import { PrismaModule } from './prisma/prisma.module';
import { SubmissionController } from './submission.controller';
import { SubmissionsService } from './submission.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [config],
      isGlobal: true,
      envFilePath: 'apps/submission-service/.env',
    }),
    PrismaModule,
  ],
  controllers: [SubmissionController],
  providers: [SubmissionsService],
})
export class SubmissionServiceModule {}
