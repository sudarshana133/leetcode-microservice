import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { LoginDto } from './dto/login.dto';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import type { RefreshTokenPayload } from './types/refreshPayload.type';
import { AUTH_PATTERNS } from '@app/libs/constants/patterns';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern({ cmd: AUTH_PATTERNS.AUTH_LOGIN })
  login(@Payload() data: LoginDto) {
    return this.authService.login(data);
  }

  @MessagePattern({ cmd: AUTH_PATTERNS.AUTH_REGISTER })
  register(@Payload() registerUserDto: RegisterDto) {
    return this.authService.register(registerUserDto);
  }

  @MessagePattern({ cmd: AUTH_PATTERNS.AUTH_REFRESH })
  refresh(@Payload() user: RefreshTokenPayload) {
    return this.authService.refreshTokens(user.sub, user.tokenId);
  }

  @MessagePattern({ cmd: AUTH_PATTERNS.AUTH_LOGOUT })
  logout(@Payload() user: RefreshTokenPayload) {
    return this.authService.logout(user.sub, user.tokenId);
  }

  @MessagePattern({ cmd: AUTH_PATTERNS.AUTH_LOGOUT_ALL })
  logoutAll(@Payload() data: { userId: string }) {
    return this.authService.logoutAll(data.userId);
  }
}
