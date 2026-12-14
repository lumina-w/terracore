# syntax=docker/dockerfile:1

# The four stages of the container dependencies standard (React Design System
# Standard, section 12). Built from the repository root
# (docker build --file ui/Dockerfile .): the workspace lockfile lives there,
# and ui/Dockerfile.dockerignore keeps every other component out of the context.
#   deps     the library's dependencies, installed once per lockfile change
#   dev      Storybook and the tests; Compose bind-mounts ui/ over it
#   build    the static Storybook
#   runtime  serves the static Storybook
FROM node:24-alpine@sha256:0b019592717d952c939500c73f855a8441f7b6d0b9ad4b4cdcaf086c7de477c4 AS deps
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@11.29.1 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY ui/package.json ui/
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --filter "@terracore/ui..." --store-dir /pnpm/store

FROM deps AS dev
COPY ui/ ui/
WORKDIR /app/ui
EXPOSE 6019
# Listens on every interface inside the container; Compose publishes it on
# loopback only.
CMD ["pnpm", "exec", "storybook", "dev", "--port", "6019", "--host", "0.0.0.0", "--no-open", "--ci"]

FROM dev AS build
RUN pnpm run storybook:build

FROM nginx:alpine@sha256:7fc0fb4af7bf006aeb31aea88069976060f8f0a0a86b667126742cc17f4e31ae AS runtime
COPY --from=build /app/ui/storybook-static /usr/share/nginx/html
EXPOSE 80
