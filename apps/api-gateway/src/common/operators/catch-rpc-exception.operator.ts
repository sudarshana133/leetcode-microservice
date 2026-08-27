import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { catchError, MonoTypeOperatorFunction, throwError } from 'rxjs';

interface RpcExceptionLike {
  statusCode?: number;
  message?: string;
  response?: {
    statusCode?: number;
    message?: string;
  };
}

export function catchRpcException<T>(): MonoTypeOperatorFunction<T> {
  return catchError((error: RpcExceptionLike) => {
    const statusCode = error?.statusCode || error?.response?.statusCode;

    const message =
      error?.message || error?.response?.message || 'Internal server error';

    switch (statusCode) {
      case 400:
        return throwError(() => new BadRequestException(message));

      case 401:
        return throwError(() => new UnauthorizedException(message));

      case 403:
        return throwError(() => new ForbiddenException(message));

      case 404:
        return throwError(() => new NotFoundException(message));

      case 409:
        return throwError(() => new ConflictException(message));

      case 503:
        return throwError(() => new ServiceUnavailableException(message));

      default:
        return throwError(() => new InternalServerErrorException(message));
    }
  });
}
