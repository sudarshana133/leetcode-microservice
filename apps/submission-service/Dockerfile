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
COPY apps/submission-service ./apps/submission-service
COPY libs ./libs
RUN pnpm exec prisma generate --schema=apps/submission-service/prisma/schema.prisma
RUN pnpm run build submission-service

# Stage 4: Install production dependencies only

FROM base AS prod-dependencies
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod --no-optional --frozen-lockfile
RUN apk add --no-cache curl && \
curl -sf https://gobinaries.com/tj/node-prune | sh && \
node-prune && \
apk del curl

# Stage 5: Runner (final production image)

FROM node:22-alpine AS runner
RUN apk add --no-cache docker-cli
WORKDIR /app
COPY --from=prod-dependencies /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/apps/submission-service/generated ./apps/submission-service/generated
COPY --from=builder /app/apps/submission-service/prisma ./apps/submission-service/prisma
COPY --from=builder /app/package.json ./package.json

EXPOSE 3003

CMD ["sh", "-c", "pnpm exec prisma migrate deploy --schema=apps/submission-service/prisma/schema.prisma && node dist/apps/submission-service/main.js"]
