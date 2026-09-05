import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { LoginDto } from '../dto/login.dto';
import { RegisterDto } from '../dto/register.dto';
import type { RefreshTokenPayload } from '../types/refreshPayload.type';
import { AUTH_PATTERNS } from '@app/libs/constants/patterns';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { AsyncContextService } from '@app/libs/async-context/async-context.service';
import { AuthService } from '../services/auth.service';

@Controller()
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    @InjectPinoLogger(AuthController.name)
    private readonly logger: PinoLogger,
    private readonly asyncContext: AsyncContextService,
  ) {}

  @MessagePattern({ cmd: AUTH_PATTERNS.AUTH_LOGIN })
  login(@Payload() payload: { data: LoginDto; requestId: string }) {
    const { data, requestId } = payload;
    return this.asyncContext.run(
      {
        requestId,
      },
      () => {
        this.logger.info(
          {
            requestId,
            email: data.email,
          },
          'Login RPC request received',
        );
        return this.authService.login(data);
      },
    );
  }

  @MessagePattern({ cmd: AUTH_PATTERNS.AUTH_REGISTER })
  register(
    @Payload() payload: { registerUserDto: RegisterDto; requestId: string },
  ) {
    const { registerUserDto, requestId } = payload;
    return this.asyncContext.run(
      {
        requestId,
      },
      () => {
        this.logger.info(
          {
            requestId,
            email: registerUserDto.email,
            username: registerUserDto.username,
          },
          'Register RPC request received',
        );
        return this.authService.register(registerUserDto);
      },
    );
  }

  @MessagePattern({ cmd: AUTH_PATTERNS.AUTH_REFRESH })
  refresh(
    @Payload() payload: { user: RefreshTokenPayload; requestId: string },
  ) {
    const { user, requestId } = payload;
    return this.asyncContext.run(
      {
        requestId,
        userId: user.sub,
      },
      () => {
        this.logger.info(
          {
            requestId,
            userId: user.sub,
          },
          'Refresh RPC request received',
        );
        return this.authService.refreshTokens(user.sub, user.tokenId);
      },
    );
  }

  @MessagePattern({ cmd: AUTH_PATTERNS.AUTH_LOGOUT })
  logout(@Payload() payload: { user: RefreshTokenPayload; requestId: string }) {
    const { user, requestId } = payload;
    return this.asyncContext.run(
      {
        requestId,
        userId: user.sub,
      },
      () => {
        this.logger.info(
          {
            requestId,
            userId: user.sub,
          },
          'Logout RPC request received',
        );
        return this.authService.logout(user.sub, user.tokenId);
      },
    );
  }

  @MessagePattern({ cmd: AUTH_PATTERNS.AUTH_LOGOUT_ALL })
  logoutAll(@Payload() data: { userId: string; requestId: string }) {
    const { userId, requestId } = data;
    return this.asyncContext.run(
      {
        requestId,
        userId,
      },
      () => {
        this.logger.warn(
          {
            requestId,
            userId,
          },
          'Logout all devices RPC received',
        );
        return this.authService.logoutAll(userId);
      },
    );
  }
}
