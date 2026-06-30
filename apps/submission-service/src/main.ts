import { NestFactory } from '@nestjs/core';
import { SubmissionServiceModule } from './submission.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const submissionApp =
    await NestFactory.createMicroservice<MicroserviceOptions>(
      SubmissionServiceModule,
      {
        transport: Transport.TCP,
        options: {
          port: 3003,
        },
      },
    );
  await submissionApp.listen();
  console.log('Submission service listening on port 3003');
}
bootstrap();
