import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import config from './config';
import { PrismaModule } from './prisma/prisma.module';
import { SubmissionController } from './submission.controller';
import { SubmissionsService } from './submission.service';
import { QueueModule } from '@app/libs/queue/queue.module';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { SERVICES } from '@app/libs/constants/services';
import { SubmissionProcessor } from './processors/submissions.processor';
import { JudgeModule } from './judge/judge.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [config],
      isGlobal: true,
      envFilePath: 'apps/submission-service/.env',
    }),
    ClientsModule.register([
      {
        name: SERVICES.PROBLEM,
        transport: Transport.TCP,
        options: {
          port: 3002,
        },
      },
    ]),
    PrismaModule,
    QueueModule,
    JudgeModule,
  ],
  controllers: [SubmissionController],
  providers: [SubmissionsService, SubmissionProcessor],
})
export class SubmissionServiceModule {}
