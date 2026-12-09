FROM node:22-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json* ./
COPY prisma ./prisma
RUN npm ci --no-audit --no-fund

FROM base AS build
# AUDIT P1-06: launch mode is evaluated by nuxt.config when the image is built.
# It MUST be supplied as a build arg; runtime environment variables cannot
# change locale list/strategy. Compose passes it from the shell/.env.
ARG NUXT_PUBLIC_LAUNCH_MODE=false
ENV NUXT_PUBLIC_LAUNCH_MODE=${NUXT_PUBLIC_LAUNCH_MODE}
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
# Create the non-root user and writable dirs first, then copy files with the
# right ownership. This avoids a recursive chown over node_modules, which
# duplicated the whole layer and was very slow.
# ffmpeg/ffprobe: every uploaded home video is re-encoded before it is served.
RUN apk add --no-cache ffmpeg \
  && addgroup -S appuser && adduser -S appuser -G appuser \
  && mkdir -p /app/storage /app/public/uploads \
  && chown appuser:appuser /app /app/storage /app/public/uploads
COPY --chown=appuser:appuser --from=build /app/.output ./.output
COPY --chown=appuser:appuser --from=build /app/prisma ./prisma
COPY --chown=appuser:appuser --from=build /app/package.json ./package.json
# Prisma CLI + engines are needed for the explicit migration step.
COPY --chown=appuser:appuser --from=deps /app/node_modules ./node_modules
USER appuser
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD node -e "fetch('http://localhost:3000/api/health').then((r)=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"
# AUDIT P2-14: migrations run in a one-shot Compose job, never at app boot.
CMD ["node", ".output/server/index.mjs"]