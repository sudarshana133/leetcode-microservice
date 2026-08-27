import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import config from './config';
import { ProblemsService } from './problems.service';
import { PrismaModule } from './prisma/prisma.module';
import { ProblemController } from './problems.controller';
import { TagsController } from './tags.controller';
import { TagsService } from './tags.service';
import { LoggerModule } from 'nestjs-pino';
import { pinoConfig } from '@app/libs/logger/pino.config';
import { ShutdownModule } from '@app/libs/shutdown/shutdown.module';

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
  controllers: [ProblemController, TagsController],
  providers: [ProblemsService, TagsService],
})
export class ProblemsServiceModule {}
