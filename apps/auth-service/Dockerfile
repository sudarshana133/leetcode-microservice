# Stage 1: Base

FROM node:22-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app

# Stage 2: Install all dependencies (development + production)

FROM base AS dependencies
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Stage 3: Build the application

FROM base AS builder

COPY package.json pnpm-lock.yaml tsconfig.json tsconfig.build.json nest-cli.json ./
COPY --from=dependencies /app/node_modules ./node_modules
COPY apps/auth-service ./apps/auth-service
COPY libs ./libs

RUN pnpm exec prisma generate --schema=apps/auth-service/prisma/schema.prisma
RUN pnpm run build auth-service

# Stage 4: Install production dependencies only

FROM base AS prod-dependencies
COPY package.json pnpm-lock.yaml ./
# Keep Prisma CLI available for runtime migration executions
RUN pnpm install --frozen-lockfile

# Stage 5: Runner (final production image)

FROM node:22-alpine AS runner
WORKDIR /app

COPY --from=prod-dependencies /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/apps/auth-service/generated ./apps/auth-service/generated
COPY --from=builder /app/apps/auth-service/prisma ./apps/auth-service/prisma
COPY --from=builder /app/apps/auth-service/prisma.config.ts ./apps/auth-service/prisma.config.ts
COPY --from=builder /app/package.json ./package.json

EXPOSE 3001

CMD ["sh", "-c", "npx prisma migrate deploy --config=apps/auth-service/prisma.config.ts && node dist/apps/auth-service/main.js"]

