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
import { LoginDto } from '../dto/login.dto';
import { RegisterDto } from '../dto/register.dto';
import type { RefreshTokenPayload } from '../types/refreshPayload.type';
import { RefreshTokenGuard } from '../guards/refreshToken.guard';
import { GetCurrentUser } from '../decorators/get-current-user.decorator';
import { JwtAuthGuard } from '../guards/accessToken.guard';
import type { JwtPayload } from '../types/jwtPaylod.type';

@Controller('auth')
export class AuthController {
  constructor(
    @Inject(SERVICES.AUTH)
    private readonly authServiceClient: ClientProxy,
  ) {}

  @Post('login')
  login(@Body() data: LoginDto) {
    return this.authServiceClient.send({ cmd: 'auth.login' }, data);
  }

  @Post('register')
  register(@Body() registerUserDto: RegisterDto) {
    return this.authServiceClient.send(
      { cmd: 'auth.register' },
      registerUserDto,
    );
  }

  @Post('refresh')
  @UseGuards(RefreshTokenGuard)
  refresh(@GetCurrentUser() user: RefreshTokenPayload) {
    return this.authServiceClient.send({ cmd: 'auth.refresh' }, { ...user });
  }

  @Delete('logout')
  @UseGuards(RefreshTokenGuard)
  logout(@GetCurrentUser() user: RefreshTokenPayload) {
    return this.authServiceClient.send({ cmd: 'auth.logout' }, { ...user });
  }

  @Delete('logout-all')
  @UseGuards(JwtAuthGuard)
  logoutAll(@GetCurrentUser('id') userId: string) {
    return this.authServiceClient.send({ cmd: 'auth.logout-all' }, { userId });
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  getProfile(@GetCurrentUser() user: JwtPayload) {
    return user;
  }
}
