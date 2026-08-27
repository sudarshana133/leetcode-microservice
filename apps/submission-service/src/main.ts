import { NestFactory } from '@nestjs/core';
import { SubmissionServiceModule } from './submission.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(SubmissionServiceModule);

  const configService = app.get(ConfigService);

  app.enableShutdownHooks();
  app.connectMicroservice<MicroserviceOptions>(
    {
      transport: Transport.TCP,
      options: {
        host: configService.get<string>('SUBMISSION_SERVICE_HOST'),
        port: configService.get<number>('SUBMISSION_SERVICE_PORT'),
      },
    },
    {
      inheritAppConfig: true,
    },
  );

  await app.startAllMicroservices();

  const httpPort = configService.get<number>('SUBMISSION_SERVICE_HTTP_PORT')!;
  await app.listen(httpPort);

  console.log(
    `Submission service listening on port ${configService.get('SUBMISSION_SERVICE_PORT')}`,
  );
  console.log(`Submission service http service listening on port ${httpPort}`);
}

void bootstrap();
