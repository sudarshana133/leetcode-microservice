import { SERVICES } from '@app/libs/constants/services';
import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { LoginDto } from '../dto/auth-dto/login.dto';
import { RegisterDto } from '../dto/auth-dto/register.dto';
import type { RefreshTokenPayload } from '../types/refreshPayload.type';
import { RefreshTokenGuard } from '../guards/refreshToken.guard';
import { GetCurrentUser } from '../decorators/get-current-user.decorator';
import { JwtAuthGuard } from '../guards/accessToken.guard';
import type { JwtPayload } from '../types/jwtPaylod.type';
import { firstValueFrom } from 'rxjs';
import { catchRpcException } from '../common/operators/catch-rpc-exception.operator';
import { AUTH_PATTERNS } from '@app/libs/constants/patterns';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { AsyncContextService } from '../../../../libs/common/src/async-context/async-context.service';

@Controller('auth')
export class AuthController {
  constructor(
    @Inject(SERVICES.AUTH)
    private readonly authServiceClient: ClientProxy,

    @InjectPinoLogger(AuthController.name)
    private readonly logger: PinoLogger,

    private readonly asyncContext: AsyncContextService,
  ) {}

  @Post('login')
  login(@Body() data: LoginDto) {
    const requestId = this.asyncContext.get('requestId');

    this.logger.info(
      {
        email: data.email,
      },
      'Login request received',
    );

    return firstValueFrom(
      this.authServiceClient
        .send(
          { cmd: AUTH_PATTERNS.AUTH_LOGIN },
          {
            data,
            requestId,
          },
        )
        .pipe(catchRpcException()),
    );
  }

  @Post('register')
  register(@Body() registerUserDto: RegisterDto) {
    const requestId = this.asyncContext.get('requestId');
    this.logger.info(
      {
        email: registerUserDto.email,
        username: registerUserDto.username,
      },
      'Regiser request received',
    );

    return firstValueFrom(
      this.authServiceClient
        .send(
          { cmd: AUTH_PATTERNS.AUTH_REGISTER },
          {
            registerUserDto,
            requestId,
          },
        )
        .pipe(catchRpcException()),
    );
  }

  @Post('refresh')
  @UseGuards(RefreshTokenGuard)
  refresh(@GetCurrentUser() user: RefreshTokenPayload) {
    const requestId = this.asyncContext.get('requestId');
    this.logger.info(
      {
        userId: user.sub,
      },
      'Token refresh requested',
    );

    return firstValueFrom(
      this.authServiceClient
        .send(
          { cmd: AUTH_PATTERNS.AUTH_REFRESH },
          {
            user,
            requestId,
          },
        )
        .pipe(catchRpcException()),
    );
  }

  @Delete('logout')
  @UseGuards(RefreshTokenGuard)
  logout(@GetCurrentUser() user: RefreshTokenPayload) {
    const requestId = this.asyncContext.get('requestId');
    this.logger.info(
      {
        userId: user.sub,
      },
      'Logout requested',
    );
    return firstValueFrom(
      this.authServiceClient
        .send(
          { cmd: AUTH_PATTERNS.AUTH_LOGOUT },
          {
            user,
            requestId,
          },
        )
        .pipe(catchRpcException()),
    );
  }

  @Delete('logout-all')
  @UseGuards(JwtAuthGuard)
  logoutAll(@GetCurrentUser('id') userId: string) {
    const requestId = this.asyncContext.get('requestId');
    this.logger.warn(
      {
        userId,
      },
      'Logout all sessions requested',
    );
    return firstValueFrom(
      this.authServiceClient
        .send(
          { cmd: AUTH_PATTERNS.AUTH_LOGOUT_ALL },
          {
            userId,
            requestId,
          },
        )
        .pipe(catchRpcException()),
    );
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  getProfile(@GetCurrentUser() user: JwtPayload) {
    const requestId = this.asyncContext.get('requestId');
    this.logger.debug(
      {
        requestId,
        userId: user.sub,
      },
      'Profile accessed',
    );
    return user;
  }
}
