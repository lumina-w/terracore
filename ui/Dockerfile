# syntax=docker/dockerfile:1

# The four stages of the container dependencies standard (React Design System
# Standard, section 12). Built from the repository root
# (docker build --file ui/Dockerfile .): the workspace lockfile lives there,
# and ui/Dockerfile.dockerignore keeps every other component out of the context.
#   deps     the library's dependencies, installed once per lockfile change
#   dev      Storybook and every test, Chromium included; Compose bind-mounts
#            ui/ over it. Visual baselines are generated and checked only here,
#            so fonts and rendering match between a workstation and CI
#   build    the static Storybook
#   runtime  serves the static Storybook
# Debian, not Alpine: Playwright's Chromium needs glibc.
FROM node:24-slim@sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8 AS deps
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@11.29.1 --activate
# Chromium and its system libraries and fonts go in before the manifests are
# copied, so a dependency change does not reinstall them: that layer is the
# slowest of the build. Keep the version equal to @playwright/test in
# pnpm-lock.yaml; if they drift, the dev stage downloads the matching browser.
ARG PLAYWRIGHT_VERSION=1.66.0
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
RUN npx --yes playwright@${PLAYWRIGHT_VERSION} install --with-deps chromium \
    && npm cache clean --force
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY ui/package.json ui/
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --filter "@terracore/ui..." --store-dir /pnpm/store

FROM deps AS dev
WORKDIR /app/ui
# Chromium for the story, accessibility and visual tests. A no-op when the
# locked Playwright matches PLAYWRIGHT_VERSION in the deps stage.
RUN pnpm exec playwright install chromium
COPY ui/ ./
EXPOSE 6019
# Listens on every interface inside the container; Compose publishes it on
# loopback only.
CMD ["pnpm", "exec", "storybook", "dev", "--port", "6019", "--host", "0.0.0.0", "--no-open", "--ci"]

FROM dev AS build
RUN pnpm run storybook:build

FROM nginx:alpine@sha256:7fc0fb4af7bf006aeb31aea88069976060f8f0a0a86b667126742cc17f4e31ae AS runtime
COPY --from=build /app/ui/storybook-static /usr/share/nginx/html
EXPOSE 80
