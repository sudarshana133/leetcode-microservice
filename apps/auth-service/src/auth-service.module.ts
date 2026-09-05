import { Module } from '@nestjs/common';
import { AuthService } from './services/auth.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import config from '../config';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from './prisma/prisma.module';
import { AuthController } from './controllers/auth.controller';
import { LoggerModule } from 'nestjs-pino';
import { pinoConfig } from '@app/libs/logger/pino.config';
import { AsyncContextModule } from '@app/libs/async-context/async-context.module';
import { ShutdownModule } from '@app/libs/shutdown/shutdown.module';
import { HealthController } from './controllers/health.controller';
import { HealthService } from './services/health.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [config],
      isGlobal: true,
      envFilePath: 'apps/auth-service/.env',
    }),
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: pinoConfig,
    }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        return {
          secret: config.get<string>('JWT_SECRET')!,
          signOptions: {
            expiresIn: '1d',
          },
        };
      },
    }),
    PrismaModule,
    AsyncContextModule,
    ShutdownModule,
  ],
  controllers: [AuthController, HealthController],
  providers: [AuthService, HealthService],
})
export class AuthServiceModule {}
