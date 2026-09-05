import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly redisClient: Redis;

  constructor(private readonly config: ConfigService) {
    this.redisClient = new Redis({
      host: config.get<string>('REDIS_HOST'),
      port: config.get<number>('REDIS_PORT'),
      password: config.get<string>('REDIS_PASSWORD'),
      lazyConnect: true,
      retryStrategy: (attempt: number) => {
        const delay = Math.min(1000 * 2 ** (attempt - 1), 20_000);
        const jitter = Math.floor(Math.random() * 250);

        return delay + jitter;
      },
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
    });

    this.redisClient.on('error', (error) => {
      console.error('Redis client connection error', error);
    });
  }

  async onModuleInit() {
    console.log('Connecting to Redis...');

    try {
      await this.redisClient.connect();
      await this.redisClient.ping();

      console.log('Connected to Redis.');
    } catch (error) {
      console.error('Failed to connect to Redis.');
      throw error;
    }
  }

  async onModuleDestroy() {
    console.log('Disconnecting from Redis...');

    if (this.redisClient.status === 'ready') {
      await this.redisClient.quit();
    } else {
      this.redisClient.disconnect();
    }

    console.log('Disconnected from Redis');
  }

  async set(key: string, value: string) {
    await this.redisClient.set(key, value);
  }

  async get(key: string) {
    return this.redisClient.get(key);
  }

  async zAdd(key: string, score: number, userId: string) {
    return this.redisClient.zadd(key, score, userId);
  }

  async zIncrBy(key: string, incrementScore: number, userId: string) {
    return this.redisClient.zincrby(key, incrementScore, userId);
  }
  async zScore(key: string, userId: string) {
    return this.redisClient.zscore(key, userId);
  }

  async zRange(key: string, min: number, max: number) {
    return this.redisClient.zrange(key, min, max);
  }

  async zRevRange(key: string, min: number, max: number) {
    return this.redisClient.zrevrange(key, min, max);
  }

  async zRevRangeWithScores(key: string, min: number, max: number) {
    const results = await this.redisClient.zrevrange(
      key,
      min,
      max,
      'WITHSCORES',
    );
    const formatted: { userId: string; score: number }[] = [];

    for (let i = 0; i < results.length; i += 2) {
      formatted.push({
        userId: results[i],
        score: Number(results[i + 1]),
      });
    }
    return formatted;
  }

  async ping() {
    return await this.redisClient.ping();
  }
}
