import { Module } from '@nestjs/common';
import { JudgeService } from './judge.service';
import { PrismaModule } from '../prisma/prisma.module';
import { SandboxModule } from '../sandbox/sandbox.module';
import { RedisModule } from '../redis/redis.module';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { SERVICES } from '@app/libs/constants/services';

@Module({
  imports: [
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
    SandboxModule,
    RedisModule,
  ],
  providers: [JudgeService],
  exports: [JudgeService],
})
export class JudgeModule {}
