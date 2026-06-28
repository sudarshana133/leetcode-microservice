import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { LoginDto } from './dto/login.dto';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import type { RefreshTokenPayload } from './types/refreshPayload.type';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern({ cmd: 'auth.login' })
  login(@Payload() data: LoginDto) {
    return this.authService.login(data);
  }

  @MessagePattern({ cmd: 'auth.register' })
  register(@Payload() registerUserDto: RegisterDto) {
    return this.authService.register(registerUserDto);
  }

  @MessagePattern({ cmd: 'auth.refresh' })
  refresh(@Payload() user: RefreshTokenPayload) {
    return this.authService.refreshTokens(user.sub, user.tokenId);
  }

  @MessagePattern({ cmd: 'auth.logout' })
  logout(@Payload() user: RefreshTokenPayload) {
    return this.authService.logout(user.sub, user.tokenId);
  }

  @MessagePattern({ cmd: 'auth.logout-all' })
  logoutAll(@Payload() data: { userId: string }) {
    return this.authService.logoutAll(data.userId);
  }

  @MessagePattern({ cmd: 'auth.get-profile' })
  getProfile(@Payload() user: { id: string }) {
    return this.authService.getProfile(user.id);
  }
}
