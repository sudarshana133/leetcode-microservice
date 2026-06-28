import { Module } from '@nestjs/common';
import { AuthController } from './controllers/auth.controller';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { SERVICES } from '@app/libs/constants/services';
import { RefreshTokenStrategy } from './strategies/refreshToken.strategy';
import { ConfigModule } from '@nestjs/config';
import config from './config';
import { AccessTokenStrategy } from './strategies/accessToken.strategy';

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
    ]),
    ConfigModule.forRoot({
      load: [config],
      isGlobal: true,
      envFilePath: 'apps/api-gateway/.env',
    }),
  ],
  controllers: [AuthController],
  providers: [RefreshTokenStrategy, AccessTokenStrategy],
})
export class ApiGatewayModule {}
