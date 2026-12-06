# syntax=docker/dockerfile:1

# ---- Stage 1: Build ----
FROM node:22-alpine AS builder

WORKDIR /app

ENV CI=true \
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0

RUN corepack enable

# Copy dependency manifests first for optimal layer caching
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# Copy application config and source
COPY index.html tsconfig.json tsconfig.app.json tsconfig.node.json vite.config.ts tailwind.config.js ./
COPY src ./src

# Type-check and build production static bundle
RUN pnpm build

# ---- Stage 2: Runtime ----
FROM nginx/nginx-unprivileged:1.30-alpine-slim AS runtime

# Apply latest Alpine security patches (e.g. busybox, openssl) while keeping runtime non-root
USER 0
RUN apk upgrade --no-cache \
    && rm -f /etc/nginx/conf.d/default.conf
USER 101:101

COPY --chown=101:101 nginx.conf /etc/nginx/conf.d/default.conf

# Validate Nginx configuration syntax during image build
RUN nginx -t

# Copy only compiled static assets from builder
COPY --from=builder --chown=101:101 /app/dist /usr/share/nginx/html

EXPOSE 8080

USER 101:101

STOPSIGNAL SIGQUIT

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null 2>&1 || exit 1

CMD ["nginx", "-g", "daemon off;"]
