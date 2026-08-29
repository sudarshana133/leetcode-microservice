# Stage 1: Base

FROM node:24-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
ENV NODE_OPTIONS="--dns-result-order=ipv4first"
RUN corepack enable && corepack prepare pnpm@11.18.0 --activate
WORKDIR /app

# Stage 2: Install all dependencies (development + production)

FROM base AS dependencies
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

# Stage 3: Build the application

FROM base AS builder

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.json tsconfig.build.json nest-cli.json ./
COPY --from=dependencies /app/node_modules ./node_modules
COPY apps/submission-service ./apps/submission-service
COPY libs ./libs

RUN pnpm prisma generate --config=apps/submission-service/prisma.config.ts
RUN pnpm run build:submission-service

# Stage 4: Install dependencies for production (including Prisma CLI)

FROM base AS prod-dependencies
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --prod --no-optional --frozen-lockfile

# Stage 5: Runner (final production image)

FROM node:24-alpine AS runner
RUN apk add --no-cache docker-cli
WORKDIR /app

COPY --from=prod-dependencies /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/apps/submission-service/generated ./apps/submission-service/generated
COPY --from=builder /app/apps/submission-service/prisma ./apps/submission-service/prisma
COPY --from=builder /app/apps/submission-service/prisma.config.ts ./apps/submission-service/prisma.config.ts
COPY --from=builder /app/package.json ./package.json

EXPOSE 3003

CMD ["sh", "-c", "node dist/apps/submission-service/main.js"]
