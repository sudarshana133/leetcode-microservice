FROM node:22-alpine

WORKDIR /app

RUN corepack enable
RUN corepack prepare pnpm@9.15.0 --activate

COPY package.json pnpm-lock.yaml ./

RUN pnpm install

COPY tsconfig.json tsconfig.build.json nest-cli.json ./

COPY apps/submission-service ./apps/submission-service
COPY libs ./libs

RUN apk add --no-cache docker-cli

RUN pnpm build submission-service

EXPOSE 3003

CMD ["node", "dist/apps/submission-service/main.js"]
