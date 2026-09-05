import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import config from './config';
import { ProblemsService } from './services/problems.service';
import { PrismaModule } from './prisma/prisma.module';
import { ProblemController } from './controllers/problems.controller';
import { TagsController } from './controllers/tags.controller';
import { TagsService } from './services/tags.service';
import { LoggerModule } from 'nestjs-pino';
import { pinoConfig } from '@app/libs/logger/pino.config';
import { ShutdownModule } from '@app/libs/shutdown/shutdown.module';
import { HealthController } from './controllers/health.controller';
import { HealthService } from './services/health.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [config],
      isGlobal: true,
      envFilePath: 'apps/problems-service/.env',
    }),
    PrismaModule,
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: pinoConfig,
    }),
    ShutdownModule,
  ],
  controllers: [ProblemController, TagsController, HealthController],
  providers: [ProblemsService, TagsService, HealthService],
})
export class ProblemsServiceModule {}
