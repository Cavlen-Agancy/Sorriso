# syntax=docker/dockerfile:1
FROM node:22-alpine AS base
RUN corepack enable
WORKDIR /app

FROM base AS deps
COPY pnpm-workspace.yaml package.json .npmrc ./
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
RUN pnpm install --config.strict-dep-builds=false --frozen-lockfile=false --filter @sorriso/web... --filter @sorriso/shared...

FROM deps AS build
COPY packages/shared packages/shared
COPY apps/web apps/web
ARG NUXT_PUBLIC_SITE_URL
ARG API_ORIGIN=http://api:4000
ENV NUXT_PUBLIC_SITE_URL=$NUXT_PUBLIC_SITE_URL
ENV API_ORIGIN=$API_ORIGIN
RUN pnpm --filter @sorriso/shared build && pnpm --filter @sorriso/web build

FROM base AS runtime
ENV NODE_ENV=production
ENV NITRO_HOST=0.0.0.0
ENV NITRO_PORT=3000
COPY --from=build /app/apps/web/.output ./.output
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
