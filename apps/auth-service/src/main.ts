import { NestFactory } from '@nestjs/core';
import { AuthServiceModule } from './auth-service.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { Logger } from 'nestjs-pino';

async function bootstrap() {
  const app = await NestFactory.create(AuthServiceModule);

  const configService = app.get(ConfigService);

  app.enableShutdownHooks();

  app.connectMicroservice<MicroserviceOptions>(
    {
      transport: Transport.TCP,
      options: {
        host: configService.get<string>('AUTH_SERVICE_HOST'),
        port: configService.get<number>('AUTH_SERVICE_PORT'),
      },
    },
    {
      inheritAppConfig: true,
    },
  );

  await app.startAllMicroservices();

  app.useLogger(app.get(Logger));
  console.log(
    `Auth service listening on port ${configService.get('AUTH_SERVICE_PORT')}`,
  );
}

void bootstrap();
