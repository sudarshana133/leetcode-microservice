import { NestFactory } from '@nestjs/core';
import { ProblemsServiceModule } from './problems.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(ProblemsServiceModule);

  const configService = app.get(ConfigService);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.TCP,
    options: {
      host: configService.get<string>('PROBLEM_SERVICE_HOST'),
      port: configService.get<number>('PROBLEM_SERVICE_PORT'),
    },
  });

  await app.startAllMicroservices();

  console.log(
    `Problems service listening on port ${configService.get('PROBLEM_SERVICE_PORT')}`,
  );
}

bootstrap();
