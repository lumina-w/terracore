# syntax=docker/dockerfile:1

# Base images pinned by digest (container dependencies standard): bump the
# digest on purpose. The install layer is reused until pnpm-lock.yaml changes;
# the pnpm store is a BuildKit cache mount, so local rebuilds skip downloads.
FROM node:24-alpine@sha256:0b019592717d952c939500c73f855a8441f7b6d0b9ad4b4cdcaf086c7de477c4 AS build
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@11.29.0 --activate

# Built from the repository root (docker build --file web/Dockerfile .): the
# workspace lockfile lives there. web/Dockerfile.dockerignore keeps every
# component but web and ui (its workspace dependency) out of the context.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY web/package.json web/
COPY ui/package.json ui/
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --filter "web..." --store-dir /pnpm/store

COPY ui/ ui/
COPY web/ web/
WORKDIR /app/web

ARG VITE_API_URL
ARG VITE_GOOGLE_OAUTH_CLIENT_ID
ARG VITE_WOMPI_PUBLIC_KEY
ARG VITE_WOMPI_BASE_URL
ENV VITE_API_URL=$VITE_API_URL \
    VITE_GOOGLE_OAUTH_CLIENT_ID=$VITE_GOOGLE_OAUTH_CLIENT_ID \
    VITE_WOMPI_PUBLIC_KEY=$VITE_WOMPI_PUBLIC_KEY \
    VITE_WOMPI_BASE_URL=$VITE_WOMPI_BASE_URL

RUN pnpm build

FROM nginx:alpine@sha256:7fc0fb4af7bf006aeb31aea88069976060f8f0a0a86b667126742cc17f4e31ae AS final
COPY web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/web/dist /usr/share/nginx/html

EXPOSE 80
