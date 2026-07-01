import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';

@Injectable()
export class RedisService {
  private readonly redisClient: Redis;

  constructor(private readonly config: ConfigService) {
    this.redisClient = new Redis({
      host: config.get<string>('REDIS_HOST'),
      port: config.get<number>('REDIS_PORT'),
      password: config.get<string>('REDIS_PASSWORD'),
    });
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
}
