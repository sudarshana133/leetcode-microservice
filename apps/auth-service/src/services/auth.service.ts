import { HttpStatus, Injectable } from '@nestjs/common';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { RpcException } from '@nestjs/microservices';
import { Role } from '../../generated/prisma';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { AsyncContextService } from '@app/libs/async-context/async-context.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    @InjectPinoLogger(AuthService.name)
    private readonly logger: PinoLogger,
    private readonly asyncContext: AsyncContextService,
  ) {}

  private saltRounds = 10;

  async register(registerUser: RegisterDto) {
    const requestId = this.asyncContext.get('requestId');
    this.logger.info(
      {
        requestId,
        email: registerUser.email,
        username: registerUser.username,
      },
      'User registration started',
    );
    const user = await this.prisma.user.findUnique({
      where: {
        email: registerUser.email,
      },
    });
    if (user) {
      this.logger.warn(
        {
          requestId,
          email: registerUser.email,
        },
        'Registration failed: user already exists',
      );
      throw new RpcException({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Username or email already taken',
      });
    }
    const hashedPassword = await bcrypt.hash(
      registerUser.password,
      this.saltRounds,
    );
    await this.prisma.user.create({
      data: {
        email: registerUser.email,
        password: hashedPassword,
        username: registerUser.username,
      },
    });
    this.logger.info(
      {
        requestId,
        email: registerUser.email,
        username: registerUser.username,
      },
      'User registered successfully',
    );
    return {
      message: 'User Created',
      status: HttpStatus.CREATED,
    };
  }

  async login(userLogin: LoginDto) {
    const requestId = this.asyncContext.get('requestId');
    this.logger.info(
      {
        requestId,
        email: userLogin.email,
      },
      'User login started',
    );
    const user = await this.prisma.user.findFirst({
      where: {
        email: userLogin.email,
      },
    });

    if (!user) {
      this.logger.warn(
        {
          requestId,
          email: userLogin.email,
        },
        'Login failed: user not found',
      );
      throw new RpcException({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Email or Password is wrong',
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      userLogin.password,
      user.password,
    );

    if (!isPasswordCorrect) {
      this.logger.warn(
        {
          requestId,
          email: userLogin.email,
        },
        'Login failed: incorrect password',
      );
      throw new RpcException({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Email or Password is wrong',
      });
    }

    const { accessToken, refreshToken, tokenId } = await this.generateTokens(
      user.id,
      user.email,
      user.username,
      user.role,
    );

    // Saving refresh token in session
    await this.prisma.session.create({
      data: {
        userId: user.id,
        sessionTokenId: tokenId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    this.logger.info(
      {
        requestId,
        userId: user.id,
        email: user.email,
      },
      'User logged in successfully',
    );

    return {
      accessToken,
      refreshToken,
    };
  }

  async refreshTokens(userId: string, tokenId: string) {
    const requestId = this.asyncContext.get('requestId');
    const session = await this.prisma.session.findFirst({
      where: {
        userId,
        sessionTokenId: tokenId,
      },
    });

    if (!session) {
      this.logger.warn(
        {
          requestId,
          userId,
          tokenId,
        },
        'Refresh tokens failed: invalid token/session not found',
      );
      throw new RpcException({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid refresh token',
      });
    }

    if (session.expiresAt < new Date()) {
      this.logger.warn(
        {
          requestId,
          userId,
          tokenId,
          sessionId: session.id,
        },
        'Refresh tokens failed: session expired',
      );
      await this.prisma.session.delete({
        where: {
          id: session.id,
        },
      });
      throw new RpcException({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Refresh token expired',
      });
    }

    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    const {
      accessToken,
      refreshToken: updatedRefreshToken,
      tokenId: updateTokenId,
    } = await this.generateTokens(
      user!.id,
      user!.email,
      user!.username,
      user!.role,
    );

    await this.prisma.session.update({
      where: {
        id: session.id,
      },
      data: {
        sessionTokenId: updateTokenId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    this.logger.info(
      {
        requestId,
        userId,
      },
      'Tokens refreshed successfully',
    );

    return {
      accessToken,
      refreshToken: updatedRefreshToken,
    };
  }

  async logout(userId: string, tokenId: string) {
    const requestId = this.asyncContext.get('requestId');
    const session = await this.prisma.session.findFirst({
      where: {
        userId,
        sessionTokenId: tokenId,
      },
    });
    if (!session) {
      this.logger.warn(
        {
          requestId,
          userId,
          tokenId,
        },
        'Logout failed: invalid session or token',
      );
      throw new RpcException({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid refresh token',
      });
    }

    await this.prisma.session.delete({
      where: {
        id: session.id,
      },
    });

    this.logger.info(
      {
        requestId,
        userId,
      },
      'User logged out successfully',
    );

    return {
      message: 'Logged out successfully',
    };
  }

  async logoutAll(userId: string) {
    const requestId = this.asyncContext.get('requestId');
    this.logger.info(
      {
        requestId,
        userId,
      },
      'User logout from all devices started',
    );
    const result = await this.prisma.session.deleteMany({
      where: {
        userId,
      },
    });
    if (result.count === 0) {
      this.logger.warn(
        {
          requestId,
          userId,
        },
        'Logout from all devices failed: no sessions found',
      );
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'No sessions found',
      });
    }

    this.logger.info(
      {
        requestId,
        userId,
        deletedSessionsCount: result.count,
      },
      'Logged out from all devices successfully',
    );

    return {
      message: 'Logged out from all devices successfully',
    };
  }

  async generateTokens(
    userId: string,
    email: string,
    username: string,
    role: Role,
  ) {
    this.logger.debug(
      {
        userId,
      },
      'Generating JWT tokens',
    );
    const accessPayload = {
      sub: userId,
      email,
      username,
      role,
    };
    const tokenId = randomUUID();
    const refreshPayload = {
      sub: userId,
      email,
      username,
      tokenId,
    };

    const accessToken = await this.jwtService.signAsync(accessPayload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: '15m',
    });

    const refreshToken = await this.jwtService.signAsync(refreshPayload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: '7d',
    });

    return {
      accessToken,
      refreshToken,
      tokenId,
    };
  }
}
