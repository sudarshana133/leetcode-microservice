import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RpcException } from '@nestjs/microservices';
import { HttpStatus } from '@nestjs/common';

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}
  async getHealthReadiness() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return {
        status: 'ok',
        database: 'ok',
      };
    } catch {
      throw new RpcException({
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        message: 'Database not ready',
      });
    }
  }
}
