# The site on our own server: a self-contained Next.js build in a small Node image.
# Build: docker build --network host --build-arg ... -t azpo-site .
# The build reads the database (migrations, pages made at build time), so POSTGRES_URL is passed as a secret.
FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_SITE_URL=https://azpo.ru
ARG NEXT_PUBLIC_SITE_URL_INTL=
ARG NEXT_PUBLIC_INDEXABLE=
ARG NEXT_PUBLIC_YM_ID=
ARG NEXT_PUBLIC_GA_ID=G-82E80GR95R
ARG NEXT_PUBLIC_VK_ID=
ARG NEXT_PUBLIC_JIVO_ID=
ARG NEXT_PUBLIC_JIVO_ID_EN=
ARG NEXT_PUBLIC_JIVO_ID_FA=
ARG NEXT_PUBLIC_JIVO_ID_DE=
ARG NEXT_PUBLIC_GTM_ID_EN=
ARG BUILD_CPUS=
ARG NEXT_PUBLIC_YANDEX_VERIFICATION=
ARG NEXT_PUBLIC_GOOGLE_VERIFICATION=
ENV NEXT_TELEMETRY_DISABLED=1 BUILD_STANDALONE=1 \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL NEXT_PUBLIC_SITE_URL_INTL=$NEXT_PUBLIC_SITE_URL_INTL NEXT_PUBLIC_INDEXABLE=$NEXT_PUBLIC_INDEXABLE \
    NEXT_PUBLIC_YM_ID=$NEXT_PUBLIC_YM_ID NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID NEXT_PUBLIC_VK_ID=$NEXT_PUBLIC_VK_ID \
    NEXT_PUBLIC_JIVO_ID=$NEXT_PUBLIC_JIVO_ID NEXT_PUBLIC_JIVO_ID_EN=$NEXT_PUBLIC_JIVO_ID_EN NEXT_PUBLIC_JIVO_ID_FA=$NEXT_PUBLIC_JIVO_ID_FA NEXT_PUBLIC_JIVO_ID_DE=$NEXT_PUBLIC_JIVO_ID_DE \
    NEXT_PUBLIC_GTM_ID_EN=$NEXT_PUBLIC_GTM_ID_EN NEXT_PUBLIC_YANDEX_VERIFICATION=$NEXT_PUBLIC_YANDEX_VERIFICATION \
    NEXT_PUBLIC_GOOGLE_VERIFICATION=$NEXT_PUBLIC_GOOGLE_VERIFICATION
RUN --mount=type=secret,id=env,required=false \
    for v in NEXT_PUBLIC_SITE_URL_INTL NEXT_PUBLIC_INDEXABLE NEXT_PUBLIC_YM_ID NEXT_PUBLIC_GA_ID NEXT_PUBLIC_VK_ID NEXT_PUBLIC_JIVO_ID \
      NEXT_PUBLIC_JIVO_ID_EN NEXT_PUBLIC_JIVO_ID_FA NEXT_PUBLIC_JIVO_ID_DE NEXT_PUBLIC_GTM_ID_EN NEXT_PUBLIC_YANDEX_VERIFICATION NEXT_PUBLIC_GOOGLE_VERIFICATION BUILD_CPUS; do eval "[ -n \"\$$v\" ] || unset $v"; done; \
    set -a; if [ -f /run/secrets/env ]; then . /run/secrets/env; fi; set +a; \
    npm run build

FROM node:22-bookworm-slim
WORKDIR /app
# Two malloc arenas: with one per thread glibc holds freed memory and the process creeps up to its limit.
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0 MALLOC_ARENA_MAX=2
RUN groupadd -r -g 1001 app && useradd -r -u 1001 -g app app && mkdir -p /app/.next/cache /media && chown -R app:app /app/.next /media
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public
USER app
EXPOSE 3000
CMD ["node", "server.js"]
