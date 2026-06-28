import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { Request } from 'express';
import { RefreshTokenPayload } from '../types/refreshPayload.type';

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get<string>('JWT_REFRESH_SECRET')!,
      ignoreExpiration: true,
      passReqToCallback: true,
    });
  }
  validate(req: Request, payload: RefreshTokenPayload) {
    const refreshToken = req.get('Authorization')?.replace('Bearer', '').trim();
    return {
      sub: payload.sub,
      username: payload.username,
      email: payload.email,
      tokenId: payload.tokenId,
      refreshToken,
    };
  }
}
