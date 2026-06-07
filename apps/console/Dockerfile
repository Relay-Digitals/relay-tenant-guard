# Build context = repo root (monorepo). Served by the universal infra/serve.mjs
# (SSR if a fetch-server build exists, else SPA static) — works whether the console
# is TanStack Start or TanStack Router SPA. VITE_* baked at build time.
FROM node:22-alpine
RUN corepack enable
WORKDIR /repo

ARG VITE_API_URL=http://localhost:8090
ARG VITE_LANDING_URL=http://localhost:3010
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_LANDING_URL=$VITE_LANDING_URL

COPY pnpm-workspace.yaml package.json pnpm-lock.yaml tsconfig.base.json ./
COPY packages ./packages
COPY apps/console ./apps/console

RUN pnpm install --filter @relay/console... --prefer-offline || pnpm install
RUN pnpm --filter @relay/console build

ENV NODE_ENV=production
ENV PORT=3001
ENV HOST=0.0.0.0
EXPOSE 3001

WORKDIR /repo/apps/console
CMD ["node", "serve.mjs"]
