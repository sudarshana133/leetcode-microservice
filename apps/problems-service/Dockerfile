FROM node:22-alpine

WORKDIR /app

RUN corepack enable
RUN corepack prepare pnpm@9.15.0 --activate

COPY package.json pnpm-lock.yaml ./

RUN pnpm install

COPY tsconfig.json tsconfig.build.json nest-cli.json ./

COPY apps/problems-service ./apps/problems-service
COPY libs ./libs

RUN pnpm build problems-service

EXPOSE 3002

CMD ["node", "dist/apps/problems-service/main.js"]
