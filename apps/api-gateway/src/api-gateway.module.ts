import { Module } from '@nestjs/common';
import { AuthController } from './controllers/auth.controller';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { SERVICES } from '@app/libs/constants/services';
import { RefreshTokenStrategy } from './strategies/refreshToken.strategy';
import { ConfigModule } from '@nestjs/config';
import config from './config';
import { AccessTokenStrategy } from './strategies/accessToken.strategy';
import { ProblemsController } from './controllers/problems.controller';
import { TagsController } from './controllers/tags.controller';
import { TestCaseController } from './controllers/testcase.controller';
import { SubmissionsController } from './controllers/submission.controller';
import { SubmissionService } from './services/submission.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: SERVICES.AUTH,
        transport: Transport.TCP,
        options: {
          port: 3001,
        },
      },
      {
        name: SERVICES.PROBLEM,
        transport: Transport.TCP,
        options: {
          port: 3002,
        },
      },
      {
        name: SERVICES.SUBMISSION,
        transport: Transport.TCP,
        options: {
          port: 3003,
        },
      },
    ]),
    ConfigModule.forRoot({
      load: [config],
      isGlobal: true,
      envFilePath: 'apps/api-gateway/.env',
    }),
  ],
  controllers: [
    AuthController,
    TagsController,
    ProblemsController,
    TestCaseController,
    SubmissionsController,
  ],
  providers: [RefreshTokenStrategy, AccessTokenStrategy, SubmissionService],
})
export class ApiGatewayModule {}
