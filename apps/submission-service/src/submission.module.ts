import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import config from './config';
import { PrismaModule } from './prisma/prisma.module';
import { SubmissionController } from './submission.controller';
import { SubmissionsService } from './submission.service';
import { QueueModule } from '@app/libs/queue/queue.module';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { SERVICES } from '@app/libs/constants/services';
import { SubmissionProcessor } from './processors/submissions.processor';
import { JudgeModule } from './judge/judge.module';
import { LoggerModule } from 'nestjs-pino';
import { pinoConfig } from '@app/libs/logger/pino.config';
import { AsyncContextModule } from '@app/libs/async-context/async-context.module';
import { ShutdownModule } from '@app/libs/shutdown/shutdown.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [config],
      isGlobal: true,
      envFilePath: 'apps/submission-service/.env',
    }),
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: pinoConfig,
    }),
    ClientsModule.registerAsync([
      {
        name: SERVICES.PROBLEM,
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get<string>('PROBLEMS_SERVICE_HOST'),
            port: configService.get<number>('PROBLEMS_SERVICE_PORT'),
          },
        }),
      },
    ]),
    PrismaModule,
    QueueModule,
    JudgeModule,
    AsyncContextModule,
    ShutdownModule,
  ],
  controllers: [SubmissionController],
  providers: [SubmissionsService, SubmissionProcessor],
})
export class SubmissionServiceModule {}
