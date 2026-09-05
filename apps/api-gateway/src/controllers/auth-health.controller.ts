import { AUTH_PATTERNS } from '@app/libs/constants/patterns';
import { SERVICES } from '@app/libs/constants/services';
import { Controller, Get, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { catchRpcException } from '../common/operators/catch-rpc-exception.operator';

@Controller('auth-health')
export class AuthHealthController {
  constructor(
    @Inject(SERVICES.AUTH)
    private readonly authService: ClientProxy,
  ) {}

  @Get('live')
  checkLive() {
    return firstValueFrom(
      this.authService
        .send(
          {
            cmd: AUTH_PATTERNS.AUTH_HEALTH_LIVE,
          },
          {},
        )
        .pipe(catchRpcException()),
    );
  }

  @Get('ready')
  checkReady() {
    return firstValueFrom(
      this.authService
        .send(
          {
            cmd: AUTH_PATTERNS.AUTH_HEALTH_READY,
          },
          {},
        )
        .pipe(catchRpcException()),
    );
  }
}
