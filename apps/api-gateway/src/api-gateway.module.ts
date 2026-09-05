import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AuthController } from './controllers/auth.controller';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { SERVICES } from '@app/libs/constants/services';
import { RefreshTokenStrategy } from './strategies/refreshToken.strategy';
import { ConfigModule, ConfigService } from '@nestjs/config';
import config from './config';
import { AccessTokenStrategy } from './strategies/accessToken.strategy';
import { ProblemsController } from './controllers/problems.controller';
import { TagsController } from './controllers/tags.controller';
import { TestCaseController } from './controllers/testcase.controller';
import { SubmissionsController } from './controllers/submission.controller';
import { SubmissionService } from './services/submission.service';
import { LoggerModule } from 'nestjs-pino';
import { pinoConfig } from '../../../libs/common/src/logger/pino.config';
import { AsyncContextModule } from '../../../libs/common/src/async-context/async-context.module';
import { AsyncContextMiddleware } from '../../../libs/common/src/async-context/async-context.middleware';
import { ShutdownService } from './services/shutdown.service';
import { RequestTrackingMiddleware } from '../middlewares/request-tracking.middleware';
import { HealthController } from './controllers/health.controller';
import { AuthHealthController } from './controllers/auth-health.controller';
import { ProblemsHealthController } from './controllers/problems-health.controller';
import { SubmissionHealthController } from './controllers/submission-health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [config],
      isGlobal: true,
      envFilePath: 'apps/api-gateway/.env',
    }),
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        return pinoConfig(config);
      },
    }),
    ClientsModule.registerAsync([
      {
        name: SERVICES.AUTH,
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get<string>('AUTH_SERVICE_HOST'),
            port: configService.get<number>('AUTH_SERVICE_PORT'),
          },
        }),
      },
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
      {
        name: SERVICES.SUBMISSION,
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get<string>('SUBMISSION_SERVICE_HOST'),
            port: configService.get<number>('SUBMISSION_SERVICE_PORT'),
          },
        }),
      },
    ]),
    AsyncContextModule,
  ],

  controllers: [
    AuthController,
    TagsController,
    ProblemsController,
    TestCaseController,
    SubmissionsController,
    HealthController,
    AuthHealthController,
    ProblemsHealthController,
    SubmissionHealthController,
  ],

  providers: [
    RefreshTokenStrategy,
    AccessTokenStrategy,
    SubmissionService,
    ShutdownService,
  ],
})
export class ApiGatewayModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AsyncContextMiddleware, RequestTrackingMiddleware)
      .forRoutes('*');
  }
}
