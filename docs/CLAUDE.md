# CLAUDE.md

Guidance for Claude Code (claude.ai/code) in this repository.

This repo has two things:

- `docs/`: the internal product documentation (markdown), kept by the daily docs sync and by hand.
- The root: the Astro site served at https://docs.terracoreapp.co, the customer guide for the whole TerraCore product (`src/content/guide/`).

## Commands

```bash
pnpm run dev          # dev server (localhost:4321)
pnpm run build        # production build -> dist/
pnpm run preview      # serve dist/
pnpm run typecheck    # astro check
pnpm run lint         # ESLint
pnpm run format:check # Prettier check (docs/ and root md files are ignored)
pnpm run test         # Vitest
pnpm run test:coverage # Vitest with the coverage gate CI runs
pnpm run test:e2e     # Playwright (builds and serves the site first)
```

Done criteria for site changes: `format:check`, `lint`, `typecheck`, `test` and `build` pass. CI (`.github/workflows/ci.yml`) delegates to the shared `shared-ci-astro.yml`, `shared-security-audit-node.yml` and `shared-gitleaks.yml` workflows of `lumina-w/agents`, like `terracore-page`. Run `test:e2e` if you touch markup, navigation or search.

## Architecture

Astro `static` output, no React, no adapter, deployed on Vercel (`vercel.json` holds the security headers and CSP). Vanilla JS in `src/scripts/`.

- `src/content/guide/<group>/<slug>.mdx`: one page per file. Frontmatter: `title`, `summary`, `icon` (Lucide name without prefix). Schema in `src/content.config.ts`.
- `src/utils/constants.ts`: single source of truth for the navigation (`GROUPS`, reading order), `LAST_REVIEWED`, the app URL and WhatsApp contact. Every page id in `GROUPS` must be an mdx file and vice versa (`constants.test.ts` checks it). Change `LAST_REVIEWED` when the content is reviewed against the product.
- `src/pages/[...slug].astro` renders each page; `search-index.json.ts` builds the client-side search index.
- Atomic design with import aliases (`@atoms`, `@molecules`, `@organisms`, `@templates`, `@layouts`, `@utils`). MDX authors get these components without importing them: `Notice`, `Steps`, `Step`, `Fields`, `Field`, `Shot`, `Cards`, `Card`, `Badge`, and the markdown table (`DocTable`). Registered in `[...slug].astro`.
- Navigation: grouped drop menus (`NavLinks.astro`), open state remembered in `localStorage` by `scripts/sidebar.ts`.

## Design system

The look follows the TerraCore Design System (claude.ai/design project "@terracore | Design System v1"). Rules:

- `src/styles/tokens.css` is a verbatim copy of the design system tokens. Never add, rename or hardcode colors, spacing, radii or shadows: use the existing token names. Change tokens in the design system first.
- Do not invent components. Components here recreate design system ones in Astro (Sidebar, Topbar, MobileAppBar, BottomSheet via `NavSheet`, PageHeader, SectionCard, ListRow, SummaryCard, Notice, Badge, Button, TextAction, IconButton, EmptyState, SearchField, DataTable look for tables). Docs-specific blocks (`Steps`, `Fields`, `Shot`, `Cards`) are compositions of those.
- Icons: Lucide only, via `@atoms/Icon.astro` (stroke 1.75).
- Copy: Spanish (Colombia), "tú", sentence case, es-CO numbers and long dates, no emojis. NEVER use the em-dash (`—`) in any page or UI string.

## Writing the guide

Product level only, for non-technical customers. The guide covers the whole product (every module and feature, Herramientas, Compras, Proveedores, Rentabilidad, Pérdidas, the Colaborador role, CSV export) without saying which plan includes what: plan contents, limits and availability live only in the `Planes` section (`/planes/semilla/`, `/planes/profesional/`, `/planes/enterprise/`: Semilla available, Profesional on a waiting list, Enterprise tailored), and other pages link there when a limit needs explaining. No prices in the guide. Use the module names exactly as the app shows them ("Panel Central", "Salud Animal"). Document the expected behavior, not audit bugs. Screenshots are empty `<Shot>` markers until they are added. Full rules and component usage: `docs/site-authoring.md`.

## Markdown docs (`docs/`)

One current file per type, named `<type>-YYYY-MM-DD.md`. Each fact lives in one document only; the others link to it. `docs/brand.md` and `docs/commercial.md` have no date in the name. The daily sync (`.github/workflows/docs-daily-sync.yml` calling `lumina-w/agents` `docs-sync.yml`) expects the dated markdown in the repo root, not in `docs/`: until `docs-sync.yml` supports a docs folder, its runs will not find or validate these files.

## Git

### Shared git flow

@.claude/shared-git-flow.md

This repo follows the same flow as the product repos: `dev -> stg -> main`, work on `<type>/<short-kebab-case-description>` branches cut from `dev`, Conventional Commits with a mandatory scope, PR into `dev`. Workflows copied from `terracore-page` (`automerge-dev`, `commit-lint`, `pr-title`, `validate-pr-base`, `delete-merged-branches`, `promote-dev-to-stg`) are byte-identical in every repo. Branch protection, `PROMOTE_TOKEN` and the other secrets are configured in GitHub settings, not here. `docs-daily-sync.yml` is specific to this repo.

## Never do

- Push or merge directly to `dev`, `stg` or `main`; always go through a PR.
- Commit secrets or a filled-in `.env`.
- Add scripts or forms that call other origins without updating the CSP in `vercel.json`.
