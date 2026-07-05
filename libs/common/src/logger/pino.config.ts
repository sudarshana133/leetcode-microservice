import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { Params } from 'nestjs-pino';

export const pinoConfig = (config: ConfigService): Params => {
  return {
    pinoHttp: {
      genReqId: (req, res) => {
        const id = req.headers['x-request-id'] || randomUUID();

        if (res && !res.headersSent) {
          res.setHeader('x-request-id', id);
        }
        return id;
      },
      serializers: {
        req(req) {
          return {
            id: req.id,
            method: req.method,
            url: req.url,
          };
        },
        res(res) {
          return {
            statusCode: res.statusCode,
          };
        },
      },
      autoLogging: {
        ignore: (req) => req.url === '/health',
      },
      redact: {
        paths: ['req.headers.authorization', 'req.headers.cookie'],
        remove: true,
      },
      customSuccessMessage(req) {
        return `${req.method} ${req.url} completed`;
      },
      customErrorMessage(req) {
        return `${req.method} ${req.url} failed`;
      },
      transport:
        config.get<string>('NODE_ENV') !== 'production'
          ? {
              target: 'pino-pretty',
              options: {
                singleLine: true,
                colorize: true,
              },
            }
          : undefined,
    },
  };
};
