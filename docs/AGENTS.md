# AGENTS.md: terracore-docs

Instructions for any AI coding agent working in this repository. What goes in
each section is in the Documentation Standard of `lumina-w/engineering-standards`
(`docs/engineering-standard/documentation-standard.md`, "AGENTS.md").

## Contents

<!-- toc -->
- [Mandatory standard](#mandatory-standard)
- [Project](#project)
- [Commands](#commands)
- [Architecture map](#architecture-map)
- [Conventions](#conventions)
- [Testing](#testing)
- [Constraints](#constraints)
- [Related repositories](#related-repositories)
<!-- tocstop -->

## Mandatory standard

Before any change, read `.agents/agent-standard.md` at the repository root and follow it. It is the
Lúmina W agent standard, a byte-for-byte copy of `docs/agent-standard.md` in
`lumina-w/engineering-standards`: branches, commits, verification, collision
checks, pull requests, merging limits and documentation. Never edit the copy; change the canonical file and recopy it. This file adds only what is
specific to this repository and wins over the standard where they overlap.

The git flow is in `.claude/shared-git-flow.md` at the repository root; `docs/` is a
component of the TerraCore monorepo and has no workflows of its own.

## Project

The public customer guide for TerraCore, served at https://docs.terracoreapp.co:
a static Astro site (no React, no adapter) deployed on Vercel. It is the docs
repository of the TerraCore product. `docs/` holds technical documentation for
this repository only (`docs/site-authoring.md`, `docs/roadmap.md`).

## Commands

This table is the only place they are written; the README links here.

| Task | Command |
|---|---|
| Install | `pnpm install --frozen-lockfile` |
| Test (full suite) | `pnpm run test` (`pnpm run test:coverage` for the coverage gate CI runs) |
| End-to-end tests | `pnpm run test:e2e` (Playwright; builds and serves the site first) |
| Typecheck | `pnpm run typecheck` |
| Lint | `pnpm run lint` |
| Format | `pnpm run format` (check: `pnpm run format:check`; `docs/` and root Markdown are ignored) |
| Build | `pnpm run build` (output in `dist/`; `pnpm run preview` serves it) |
| Run locally | `pnpm run dev` (localhost:4404; from `docs/`, after `pnpm install` at the repository root) |
| Tables of contents | `python3 <engineering-standards>/scripts/docs_toc.py --fix` |

Done criteria for site changes: `format:check`, `lint`, `typecheck`, `test`
and `build` pass. Run `test:e2e` too when touching markup, navigation or
search.

## Architecture map

| Folder | What lives there |
|---|---|
| `src/content/guide/` | One MDX page per file, `<group>/<slug>.mdx`. Frontmatter `title`, `summary`, `icon` (Lucide name without prefix); schema in `src/content.config.ts` |
| `src/utils/` | `constants.ts`: single source of truth for the navigation (`GROUPS`, reading order), `LAST_REVIEWED`, the app URL and the WhatsApp contact |
| `src/pages/` | `[...slug].astro` renders each page and registers the MDX components; `search-index.json.ts` builds the client-side search index |
| `src/components/` | Atomic design (`atoms`, `molecules`, `organisms`, `templates`) behind the `@atoms`, `@molecules`, `@organisms`, `@templates` aliases |
| `src/layouts/` | Page layouts (`@layouts`) |
| `src/scripts/` | Vanilla JS: search, sidebar state in `localStorage`, table of contents, tour, PWA |
| `src/styles/` | `tokens.css` (verbatim copy of the design system tokens) and fonts |
| `src/integrations/` | Astro integrations (offline PWA) |
| `public/` | Static assets; the brand icons are copied from `@terracore/ui` by `scripts/copy-brand.mjs` before `dev` and `build` (not in git) |
| `scripts/` | Maintenance utilities (app tour video recorder) |
| `e2e/` | Playwright specs |
| `docs/` | Technical docs of this repository |

Authoring rules and component usage in [docs/site-authoring.md](/docs/site-authoring.md).

## Conventions

- MDX authors get these components without importing them: `Notice`, `Steps`,
  `Step`, `Fields`, `Field`, `Shot`, `Cards`, `Card`, `Badge`, and the
  Markdown table (`DocTable`). They are registered in `[...slug].astro`.
- Every page id in `GROUPS` must be an MDX file and vice versa
  (`constants.test.ts` checks it). Change `LAST_REVIEWED` when the content is
  reviewed against the product.
- Navigation: grouped drop menus (`NavLinks.astro`), open state remembered in
  `localStorage` by `src/scripts/sidebar.ts`.
- Design system: the look follows the TerraCore Design System (claude.ai/design
  project "@terracore | Design System v1"). `src/styles/tokens.css` is a
  verbatim copy of its tokens: never add, rename or hardcode colors, spacing,
  radii or shadows; change tokens in the design system first. Do not invent
  components: the ones here recreate design system components in Astro, and
  docs-specific blocks (`Steps`, `Fields`, `Shot`, `Cards`) are compositions of
  those. Icons: Lucide only, via `@atoms/Icon.astro` (stroke 1.75).
- Writing the guide: product level only, for non-technical customers. It covers
  the whole product without saying which plan includes what: plan contents,
  limits and availability live only in the `Planes` section
  (`/planes/semilla/`, `/planes/profesional/`, `/planes/enterprise/`), and
  other pages link there when a limit needs explaining. No prices. Use the
  module names exactly as the app shows them ("Panel Central", "Salud Animal").
  Document the expected behavior, not audit bugs. Screenshots are empty
  `<Shot>` markers until they are added.

## Testing

Vitest unit tests live next to the code (`src/utils/*.test.ts`); run one file
with `pnpm exec vitest run <path>`. Playwright specs in `e2e/` run against the
built site served on port 4321 (`pnpm run test:e2e` builds and serves it). No
database or external service is needed.

## Constraints

- Language of end-user-facing text: Spanish (Colombia), "tú", sentence case,
  es-CO numbers and long dates, no emojis. Never use the em-dash in any page or
  UI string.
- Never push or merge directly to `dev`, `stg` or `main`; always go through a
  PR.
- Never commit secrets or a filled-in `.env`.
- Never add scripts or forms that call other origins without updating the CSP
  in `vercel.json` (it holds the security headers).
- Internal and commercial product documentation does not go here: it lives in
  `lumina-w/luminaw-os-back` (`docs/products/terracore/`). This repository is public.

## Related repositories

| Repository | What crosses between them |
|---|---|
| `terracore-front` | The app the guide documents; module names and behavior must match it |
| `terracore` (`api/`) | Product behavior the guide describes (plans, limits, roles) |
| `terracore-page` | The landing, which links to this guide |
| `luminaw-os-back` | Internal and commercial TerraCore product documentation |
