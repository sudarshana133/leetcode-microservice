import { SERVICES } from '@app/libs/constants/services';
import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Post,
  Req,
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
import type { Request } from 'express';

@Controller('auth')
export class AuthController {
  constructor(
    @Inject(SERVICES.AUTH)
    private readonly authServiceClient: ClientProxy,

    @InjectPinoLogger(AuthController.name)
    private readonly logger: PinoLogger,
  ) {}

  @Post('login')
  login(@Body() data: LoginDto, @Req() req: Request) {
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
            requestId: req.id,
          },
        )
        .pipe(catchRpcException()),
    );
  }

  @Post('register')
  register(@Body() registerUserDto: RegisterDto, @Req() req: Request) {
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
            requestId: req.id,
          },
        )
        .pipe(catchRpcException()),
    );
  }

  @Post('refresh')
  @UseGuards(RefreshTokenGuard)
  refresh(@GetCurrentUser() user: RefreshTokenPayload, @Req() req: Request) {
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
            requestId: req.id,
          },
        )
        .pipe(catchRpcException()),
    );
  }

  @Delete('logout')
  @UseGuards(RefreshTokenGuard)
  logout(@GetCurrentUser() user: RefreshTokenPayload, @Req() req: Request) {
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
            requestId: req.id,
          },
        )
        .pipe(catchRpcException()),
    );
  }

  @Delete('logout-all')
  @UseGuards(JwtAuthGuard)
  logoutAll(@GetCurrentUser('id') userId: string, @Req() req: Request) {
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
            requestId: req.id,
          },
        )
        .pipe(catchRpcException()),
    );
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  getProfile(@GetCurrentUser() user: JwtPayload, @Req() req: Request) {
    this.logger.debug(
      {
        requestId: req.id,
        userId: user.sub,
      },
      'Profile accessed',
    );
    return user;
  }
}
