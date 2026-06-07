# Build context = repo root (monorepo). TanStack Start fetch-server build served
# via infra/serve.mjs (mounted by compose). VITE_* baked at build time.
FROM node:22-alpine
RUN corepack enable
WORKDIR /repo

ARG VITE_API_URL=http://localhost:8090
ARG VITE_CONSOLE_URL=http://localhost:3011
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_CONSOLE_URL=$VITE_CONSOLE_URL

COPY pnpm-workspace.yaml package.json pnpm-lock.yaml tsconfig.base.json ./
COPY packages ./packages
COPY apps/landing ./apps/landing

RUN pnpm install --filter @relay/landing... --prefer-offline || pnpm install
RUN pnpm --filter @relay/landing build

ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0
EXPOSE 3000

# This Start build emits a fetch-server (dist/server/server.js) + static dist/client;
# infra/serve.mjs wraps it into a Node listener.
WORKDIR /repo/apps/landing
CMD ["node", "serve.mjs"]
