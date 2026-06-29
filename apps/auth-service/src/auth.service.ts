import {
  HttpStatus,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from './prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { Role } from '@prisma/client';
import { RpcException } from '@nestjs/microservices';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  private saltRounds = 10;

  async register(registerUser: RegisterDto): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: {
        email: registerUser.email,
      },
    });
    if (user) {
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
    return {
      message: 'User Created',
      status: HttpStatus.CREATED,
    };
  }

  async login(userLogin: LoginDto) {
    const user = await this.prisma.user.findFirst({
      where: {
        email: userLogin.email,
      },
    });

    if (!user) {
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
    return {
      accessToken,
      refreshToken,
    };
  }

  async refreshTokens(userId: string, tokenId: string) {
    const session = await this.prisma.session.findFirst({
      where: {
        userId,
        sessionTokenId: tokenId,
      },
    });

    if (!session) {
      throw new RpcException({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid refresh token',
      });
    }

    if (session.expiresAt < new Date()) {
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

    return {
      accessToken,
      refreshToken: updatedRefreshToken,
    };
  }

  async logout(userId: string, tokenId: string) {
    const session = await this.prisma.session.findFirst({
      where: {
        userId,
        sessionTokenId: tokenId,
      },
    });
    if (!session) {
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
    return {
      message: 'Logged out successfully',
    };
  }

  async logoutAll(userId: string) {
    const result = await this.prisma.session.deleteMany({
      where: {
        userId,
      },
    });
    if (result.count === 0) {
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'No sessions found',
      });
    }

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

  getProfile = async (userId: string) => {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
      },
    });

    if (!user) {
      throw new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'User not found',
      });
    }

    return user;
  };
}
