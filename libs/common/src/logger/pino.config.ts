import { ConfigService } from '@nestjs/config';
import { Params } from 'nestjs-pino';
import { randomUUID } from 'node:crypto';

export const pinoConfig = (config: ConfigService): Params => {
  return {
    pinoHttp: {
      genReqId: (req, res) => {
        const id = (req.headers['x-request-id'] as string) ?? randomUUID();

        req.headers['x-request-id'] = id;

        if (!res.headersSent) {
          res.setHeader('x-request-id', id);
        }

        return id;
      },
      serializers: {
        req() {
          return null;
        },
        res() {
          return null;
        },
      },
      customAttributeKeys: {
        reqId: 'requestId',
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
      customProps: (req, res) => ({
        requestId: req.id,
        method: req.method,
        url: req.url,
        statusCode: res.statusCode,
      }),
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
