# syntax=docker/dockerfile:1

ARG NODE_VERSION=26
ARG PNPM_VERSION=12.15.0

# -- Base stage --
FROM node:${NODE_VERSION}-alpine AS base
ARG PNPM_VERSION
ENV DATABASE_URL=file:/data/hangar.db
RUN npm install --global pnpm@${PNPM_VERSION}
WORKDIR /app

# -- Dependencies stage --
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --ignore-scripts && pnpm rebuild

# -- Build stage --
FROM deps AS build
COPY . .
RUN pnpm run postinstall && pnpm run build

# -- Migration stage --
FROM deps AS migrate
COPY prisma.config.ts ./
COPY prisma ./prisma
RUN mkdir -p /data && chown node:node /data
USER node
CMD ["node_modules/.bin/prisma", "migrate", "deploy"]

# -- Runtime stage --
FROM node:${NODE_VERSION}-alpine AS runtime

ENV NODE_ENV=production \
    NITRO_HOST=0.0.0.0 \
    NITRO_PORT=3000

WORKDIR /app

RUN mkdir -p /data && chown node:node /data

COPY --from=build --chown=node:node /app/.output ./.output

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]

  CMD ["node", ".output/server/index.mjs"]
