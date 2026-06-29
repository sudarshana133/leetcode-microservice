import { NestFactory } from '@nestjs/core';
import { ProblemsServiceModule } from './problems.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const problemsApp = await NestFactory.createMicroservice<MicroserviceOptions>(
    ProblemsServiceModule,
    {
      transport: Transport.TCP,
      options: {
        port: 3002,
      },
    },
  );
  await problemsApp.listen();
  console.log('Problems service listening on 3002');
}
bootstrap();
