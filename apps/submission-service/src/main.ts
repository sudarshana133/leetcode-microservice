import { NestFactory } from '@nestjs/core';
import { SubmissionServiceModule } from './submission.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(SubmissionServiceModule);
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.TCP,
    options: {
      port: 3003,
    },
  });
  await app.startAllMicroservices();
  await app.listen(3004);

  console.log('Submission service listening on port 3003');
  console.log('Submission service http service listening on port 3004');
}
bootstrap();
