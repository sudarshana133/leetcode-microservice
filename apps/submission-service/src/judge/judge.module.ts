import { Module } from '@nestjs/common';
import { JudgeService } from './judge.service';
import { PrismaModule } from '../prisma/prisma.module';
import { SandboxModule } from '../sandbox/sandbox.module';
import { RedisModule } from '../redis/redis.module';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { SERVICES } from '@app/libs/constants/services';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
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
    SandboxModule,
    RedisModule,
  ],

  providers: [JudgeService],

  exports: [JudgeService, RedisModule],
})
export class JudgeModule {}
