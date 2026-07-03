FROM node:22-alpine

WORKDIR /app

RUN corepack enable
RUN corepack prepare pnpm@9.15.0 --activate

COPY package.json pnpm-lock.yaml ./

RUN pnpm install

COPY tsconfig.json tsconfig.build.json nest-cli.json ./

COPY apps/api-gateway ./apps/api-gateway
COPY libs ./libs

RUN pnpm build api-gateway

EXPOSE 3000

CMD ["node", "dist/apps/api-gateway/main.js"]
