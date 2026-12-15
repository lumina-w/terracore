# Roadmap

Pending work on this repository. Each item says what is missing and who it depends on; a closed item is deleted (its history stays in git and the pull requests).

## Contents

<!-- toc -->
- [Responsive guide screenshots and callout highlights (in progress)](#responsive-guide-screenshots-and-callout-highlights-in-progress)
- [Guide assistant (pending)](#guide-assistant-pending)
  - [Models and providers](#models-and-providers)
  - [Implementation](#implementation)
  - [Proposed limits (adjustable after measuring the real cost)](#proposed-limits-adjustable-after-measuring-the-real-cost)
- [Owner operations](#owner-operations)
- [Engineering standards adoption (audit 2026-12-07)](#engineering-standards-adoption-audit-2026-12-07)
  - [Repo settings and metadata](#repo-settings-and-metadata)
  - [2. Enforcement layers](#2-enforcement-layers)
  - [3. Path standard](#3-path-standard)
  - [4. Pull request flow into dev](#4-pull-request-flow-into-dev)
  - [5. Promotion and release](#5-promotion-and-release)
  - [6. Delivery](#6-delivery)
  - [7. Container dependencies](#7-container-dependencies)
  - [8. AI agents](#8-ai-agents)
  - [10. Environment](#10-environment)
  - [Documentation standard](#documentation-standard)
  - [Security testing](#security-testing)
<!-- tocstop -->

## Responsive guide screenshots and callout highlights (in progress)

Standardize every `<Shot>` in `docs/src/content/guide/` with dual responsive variants (desktop `1440x900` as `/capturas/<name>.webp` and mobile/tablet `390x844` @2x as `/capturas/<name>-mobile.webp`, auto-detected by `Shot.astro`) and DOM-measured `highlights` / `mobileHighlights` (`zoom: 1`) on secondary tabs and target controls. Depends on: agent / docs maintainer.

Completed in PR #455 (`dev`): `empezar` (`crear-cuenta`, `recorrido`) and `finca` (`animales`, `cultivos`, `produccion`, `salud-animal`, `insumos`, `herramientas`).

Pending sections:

- [ ] `numeros/`: `panel.mdx`, `finanzas.mdx`, `movimientos.mdx`, `notificaciones.mdx`
- [ ] `equipo/`: `sedes.mdx`, `usuarios.mdx`, `roles-permisos.mdx`, `perfil.mdx`
- [ ] `suscripcion/`: `estado-cuenta.mdx`, `prueba-gratuita.mdx`, `tarjeta-pagos.mdx`, `cancelar.mdx`
- [ ] `datos/`: `importar-csv.mdx`, `instalar-app.mdx`, `sin-conexion.mdx`
- [ ] `flujos/`: `aceptar-invitacion.mdx`, `contrasena-temporal.mdx`, `cuenta-bloqueada.mdx`, `plan-requerido.mdx`, `recuperar-contrasena.mdx`, `restablecer-contrasena.mdx`, `solicitud-exportacion.mdx`, `solo-lectura.mdx`
- [ ] Audit `planes/` and `referencia/` for any remaining `<Shot>` entries

## Guide assistant (pending)

Assistant with RAG for the public guide (`https://docs.terracoreapp.co`), from the TerraCore AI assistants proposal. Not implemented; do not announce publicly as available. Product-wide decisions live in `terracore-back`, `docs/roadmap.md`, "Product".

### Models and providers

- **LLM**: Anthropic API, Claude Haiku 5.5 (`claude-haiku-5-5`).
- **Embeddings**: Voyage AI. Check its documentation for the current multilingual model when implementing.
- **Keys**: only on the server (Vercel environment variables). Never in the client or the repository.
- **Privacy**: this public assistant has no access to customer data.

### Implementation

- **Scope**: summarize the step by step of the guide and link the exact section.
- **Source**: only `src/content/guide/**/*.mdx`. Never `docs/` or other files.
- **Indexing at build or deploy**:
  - A script in `scripts/` splits each `.mdx` by headings into fragments with title, URL, anchor, text and hash.
  - It creates Voyage AI embeddings only for new or changed fragments (by hash).
  - It stores them in a pgvector table in the shared Supabase and deletes fragments that no longer exist.
- **Endpoint**:
  - A Vercel Function turns the question into an embedding and finds the nearest fragments (top-k 6).
  - It calls Claude Haiku with those fragments and answers with the links.
  - When no relevant fragment is found it says so and hands off to support.
- **Widget**: an Astro component with vanilla JS, using the design system tokens and components as the repository's `CLAUDE.md` says.
- **Publication for the backend**:
  - On every build, publish a static JSON with the fragments (title, URL, anchor, text, hash). It is public content.
  - On every merge to `main`, notify `terracore-back` with `repository_dispatch` (the backend indexes the fragments for the app assistant).
- **Security**:
  - Rate limiting per IP with a counter in the shared Supabase.
  - Validate the input length.
  - Update the CSP in `vercel.json`.
  - System prompt instructions against prompt injection and to stay on topic.

### Proposed limits (adjustable after measuring the real cost)

- 20 messages per session, 60 per IP per hour, input of at most 800 characters, answer of at most 800 tokens, top-k 6.
- On reaching a limit answer 429 with a clear message; monthly spend limit set in the Anthropic console, with an alert at 80%.

## Owner operations

- [ ] **Branch protection**: confirm branch protection and required checks on `dev`, `stg` and `main`. Not verified (needs the owner's admin access). Depends on: the owner.

## Engineering standards adoption (audit 2026-12-07)

Read-only audit of this repository against engineering-standards v1.14.1, taken on 2026-12-08 (UTC), rechecked on 2026-12-09 against `origin/dev`. Each item is a gap to close, normally through the repository's `Adopt engineering-standards` issue. Branch protection details (reviews, admins, push allowlist) could not be read and are not listed.

### Repo settings and metadata

- [ ] **LICENSE**: No `LICENSE` file (GitHub `license=none`). Add PROPRIETARY template.

### 2. Enforcement layers

- [ ] **Layer 1**: No dev-standards package, no devcontainer.

### 3. Path standard

- [ ] **no-parent-paths caller**: Missing (agent PR #143 open).
- [ ] **`@/` + lint**: `@components/*`-style aliases, no `no-restricted-imports`; 11 files with relative imports.

### 4. Pull request flow into dev

- [ ] **commitlint config**: `dev-standards-ref: v0.6.0`.
- [ ] **validate-pr-base**: No `auto_merge_enabled`.
- [ ] **Claude Code Review**: Fails on promotion PR.

### 5. Promotion and release

- [ ] **Promotion merging**: Run `47946187761` failed; PR #141 still open.
- [ ] **stg/main workflows**: stg `@v0.26.0`, main `agents@v4`; `dependabot.yml` on stg/main.
- [ ] **release.yml**: Missing; no tags. Note: this repo is also the target of other repos' `versions.json` PRs (release standard).

### 6. Delivery

- [ ] **Vercel prebuilt**: No Dockerfile / `build` stage.

### 7. Container dependencies

- [ ] **Dockerfile, `.dockerignore`**: Missing.
- [ ] **devcontainer**: Missing.

### 8. AI agents

- [ ] **Adopt issue**: #132, 7 sections pending.

### 10. Environment

- [ ] **Ports**: No port in `astro.config.mjs` (default 4321; standard docs port 4404); `preview:e2e` 4321.
- [ ] **`.env.example` documented**: docs_check: `CONTACT_WHATSAPP`, `PUBLIC_SITE_URL` not documented in any Markdown file.

### Documentation standard

- [ ] **README**: `# terracore-docs`, Spanish, no template sections, description not repeated.
- [ ] **SECURITY.md / CHANGELOG.md / LICENSE**: Missing (LICENSE counted above).
- [ ] **Table of contents**: 4 files missing at audit time: `.claude/CHECKPOINT.md`, `.github/pull_request_template.md`, `README.md`, `docs/site-authoring.md`.

### Security testing

- [ ] **DAST baseline**: No caller.
