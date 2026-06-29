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

@Controller('auth')
export class AuthController {
  constructor(
    @Inject(SERVICES.AUTH)
    private readonly authServiceClient: ClientProxy,
  ) {}

  @Post('login')
  login(@Body() data: LoginDto) {
    return firstValueFrom(
      this.authServiceClient
        .send({ cmd: AUTH_PATTERNS.AUTH_LOGIN }, data)
        .pipe(catchRpcException()),
    );
  }

  @Post('register')
  register(@Body() registerUserDto: RegisterDto) {
    return firstValueFrom(
      this.authServiceClient
        .send({ cmd: AUTH_PATTERNS.AUTH_REGISTER }, registerUserDto)
        .pipe(catchRpcException()),
    );
  }

  @Post('refresh')
  @UseGuards(RefreshTokenGuard)
  refresh(@GetCurrentUser() user: RefreshTokenPayload) {
    return firstValueFrom(
      this.authServiceClient
        .send({ cmd: AUTH_PATTERNS.AUTH_REFRESH }, { ...user })
        .pipe(catchRpcException()),
    );
  }

  @Delete('logout')
  @UseGuards(RefreshTokenGuard)
  logout(@GetCurrentUser() user: RefreshTokenPayload) {
    return firstValueFrom(
      this.authServiceClient
        .send({ cmd: AUTH_PATTERNS.AUTH_LOGOUT }, { ...user })
        .pipe(catchRpcException()),
    );
  }

  @Delete('logout-all')
  @UseGuards(JwtAuthGuard)
  logoutAll(@GetCurrentUser('id') userId: string) {
    return firstValueFrom(
      this.authServiceClient
        .send({ cmd: AUTH_PATTERNS.AUTH_LOGOUT_ALL }, { userId })
        .pipe(catchRpcException()),
    );
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  getProfile(@GetCurrentUser() user: JwtPayload) {
    return user;
  }
}
