# Roadmap

Pending work on this repository. Each item says what is missing and who it depends on; a closed item is deleted (its history stays in git and the pull requests).

## Contents

<!-- toc -->
- [Product](#product)
- [Owner operations](#owner-operations)
- [Backend work](#backend-work)
- [AI assistant (pending)](#ai-assistant-pending)
- [Engineering standards adoption (audit 2026-12-07)](#engineering-standards-adoption-audit-2026-12-07)
  - [Repo settings and metadata](#repo-settings-and-metadata)
  - [1. Agent and git flow text](#1-agent-and-git-flow-text)
  - [2. Enforcement layers](#2-enforcement-layers)
  - [4. Pull request flow into dev](#4-pull-request-flow-into-dev)
  - [5. Promotion and release](#5-promotion-and-release)
  - [6. Delivery](#6-delivery)
  - [7. Container dependencies](#7-container-dependencies)
  - [8. AI agents](#8-ai-agents)
  - [10. Environment and API reference](#10-environment-and-api-reference)
  - [Documentation standard](#documentation-standard)
  - [Security testing](#security-testing)
- [Monorepo migration](#monorepo-migration)
- [UI library](#ui-library)
  - [Phases](#phases)
  - [Inventory of `ui/` (2026-12-13)](#inventory-of-ui-2026-12-13)
  - [Inventory of `web/src/components/` (2026-12-13)](#inventory-of-websrccomponents-2026-12-13)
  - [Waiting on the owner for the library](#waiting-on-the-owner-for-the-library)
<!-- tocstop -->

## Product

Product-wide items with no single repository: business decisions, pricing and owner decisions. Internal roadmap: nothing listed here is announced publicly as available (the customer offer is in `commercial`, "Offer"). The documents cited by name (`open-findings`, `commercial`, `product`, `data-model`) live in `lumina-w/luminaw-os-back`, `docs/products/terracore/`.

- [ ] **14-day free trial**: document and decide when the temporary 14-day free trial is retired. Commercial decision, no date (owner's decision, 2026-10-03; see `commercial`, "Offer"). Depends on: the owner.
- [ ] **Open business decisions of the audit**: see "Product decisions" in `open-findings`. Depends on: the owner.
- [ ] **Realistic seed data and final legal checklist** before a demo or sale. Depends on: the owner.
- [ ] **Not available, do not announce as available**: custom management reports, integrations API, DIAN/NIIF base.
- [ ] **Out of the MVP scope**: financial forecasting, full electronic invoicing, multi-currency, automated PDF reports.
- [ ] **Read the product catalog from the apps**: terracore-page, terracore-docs and terracore-front still carry their own copy of plans, prices and FAQs; switch them to `/api/v1/public/*` and set `CATALOG_REBUILD_WEBHOOK_URLS` to their deploy hooks. Repos: `terracore-page`, `terracore-docs`, `terracore-front`.
  - Keep published plan prices, billing intervals, limits and feature availability aligned with backend enforcement and Wompi charges.
  - Isolate environments and verify prices server-side at checkout.
  - Define secure publication, outage and stale-data behavior, rollback and auditability before implementation.
- [ ] **Verify on stg what the audit left [NOT VERIFIED]**: the 47-flow smoke test and the 610 flows (see `open-findings`). Start by confirming that the current front is deployed on stg and that the nginx CSP lets a card be saved with Wompi. Depends on: the owner.
- [ ] **Open decision: vaccines without the Veterinarian position**: let an Administrator register vaccines without the Veterinarian position. Today only the Veterinarian position can, and the guide invites the user to contact the team (`product`, Animal health). Repos: `terracore-back` and `terracore-front`, if decided. Owner's decision, 2026-10-03: stays open.
- [ ] **Open decision: cap or daily digest for the overdue vaccine reminder**. One `vacuna_vencida` goes out per overdue record, per recipient, per day, in the app and by WhatsApp for whoever opted in, with no limit. A history import with past next-dose dates left as "No" turns every row into a daily reminder. See `open-findings`, "Vaccine reminders". Depends on: the owner.
- [ ] **Open decisions of the Wompi charge**: the 300-second anti-replay window against webhook retries, 401 and 422 errors treated as our own failure, 3-D Secure and JWE tokenization. See `open-findings`, High priority. Depends on: the owner.

## Owner operations

Server, account and secret tasks that agents cannot do or verify (the VPS and repository secrets are not readable).

- [ ] **Brevo**: authorize the VPS IP (`77.37.49.224`) in Brevo or turn off the IP block. Until then SMTP answers 525 "Unauthorized IP" (reported by the owner in the VPS session, [NOT VERIFIED] in code) and every invitation or access resend fails with 400 `invitation_email_failed`. Depends on: the owner.
- [ ] **Old vaccination tables, production row count**: count the rows of the three tables of the retired vaccination subsystem (`SELECT count(*)` on `vacunas`, `registros_vacunacion` and `dosis_vacunacion`) to decide whether the models and tables are dropped (see "Backend work"). Depends on: the owner.
- [ ] **Wompi `WOMPI_INTEGRITY_SECRET`**: define it on the VPS (`.env` and `.env.stg`). The new charge (#282) needs it: without that secret no charge is sent. Depends on: the owner.
- [ ] **Wompi sandbox**: run the checklist of `api/docs/PRODUCTION_READINESS.md` in the sandbox (nothing of the new charge has run against Wompi) and count the older cards: rows of `payment_methods` without a payment source cannot be charged and those customers must enter their card again. Depends on: the owner.
- [ ] **Redis broker**: confirm that `CELERY_BROKER_URL` on the VPS points to the `redis` service. The rate-limit counters live there (since #282) and fail closed: while Redis does not answer, a rate-limited endpoint (login included) answers 500. Depends on: the owner.
- [ ] **Web Push VAPID keys**: generate the VAPID keypair and load `WEBPUSH_*` on the VPS; nothing is sent without `WEBPUSH_ENABLED=True` (`api/config/settings/base.py`). Depends on: the owner.
- [ ] **WhatsApp integration** (blocked by business verification in Meta). Sending, preferences and the delivery webhook are built, but production waits for business and phone number verification in Meta Business (the business is not incorporated yet). Meanwhile the option stays disabled in the front and in-app plus Web Push notifications are used. Depends on: the owner.
  - Verify the business and the number in Meta Business, System User token and webhook subscription.
  - Approve and activate the templates (`terracore_alerta` and per module).
  - Load `WHATSAPP_*` on the VPS and set `WHATSAPP_ENABLED=True`; checklist in `deploy/DEPLOYMENT.md`, "WhatsApp notifications".
  - Update the Habeas Data text and register a payment method in Meta.
- [ ] **Enterprise agreed prices (DR-14)**: enter each Enterprise customer's agreed price in the admin (`Tenant.custom_price_cents`); until then an Enterprise tenant is charged and counted at the 10,000,000 COP list price. Depends on: the owner.
- [ ] **`SELLABLE_PLANS`**: when Profesional or Enterprise open for sale, widen `SELLABLE_PLANS` in the production `.env` (default `semilla`); until then redeeming licenses of those plans is refused and the app hides their offers. Depends on: the owner.
- [ ] **Required checks**: confirm that branch protection on `dev`, `stg` and `main` requires the `ci / ...` names documented in `CLAUDE.md` (`ci / Lint & test (pytest)`, `ci / Docker build (backend)`, `ci / gate`) and `pr-title / PR title (Conventional Commits)`; with the old bare names the check never resolves. Real branch protection state not verified (needs the owner's admin access). Depends on: the owner.
- [ ] **Re-register the `terracore-vps` deploy runner** with `register-deploy-runner.sh --reconfigure` (user `terracore-runner`, `/opt/actions-runner/terracore-deploy`). Depends on: the owner.
- [ ] **Replace the old `/root/register-deploy-runner.sh`** on the VPS with the engineering-standards copy. Depends on: the owner (root SSH is closed).
- [ ] **Delete the old deploy SSH keys**: the repository secrets `HOSTINGER_SSH_KEY` and `HOSTINGER_SSH_KEY_STG` and their public keys in `~deploy/.ssh/authorized_keys` on the VPS. Deploys already run through the `terracore-vps` runner, so they are unused. Recorded on 2026-12-05; not verified since 2026-12-05. Depends on: the owner.
- [ ] **Real certificate for stg**: `stg.terracoreapp.co` (port 2053) serves a self-signed origin certificate, so its Cloudflare zone cannot use SSL mode "Full (strict)" until it gets a real certificate. Recorded on 2026-12-05; not verified since 2026-12-05. Depends on: the owner.

## Backend work

- [ ] **Import decimals**: the decimal comma of the animal weight was fixed (front #250), but the decimal defects of the other amounts remain (`open-findings`, "CSV import corrupts numbers silently"). Repos: `terracore-back` and `terracore-front`.
- [ ] **Open [CRITICAL] items of the 2026-10-02 audit** (list and detail in `open-findings`, High priority):
  - Unconfirmed accounts (decision).
  - Push order between models and duplicates from a lost response: they need a change in the client or in the `/sync/` protocol (back and front).
  - Production without the deploy by digest.
  - `promote` deadlocks on the single runner.
- [ ] **Financial history per facility, open part**: a scoped user on a single-facility account has no selector to reach their history, no backfill of earlier months, rows of a deleted facility. See `open-findings`, "Financial history per facility". Repos: `terracore-back` and `terracore-front`.
- [ ] **Sessions, open part** after closing sessions on password change: tokens issued before the change, password changed from `/lw-console/`, role fixed in the JWT, unencrypted tokens in the browser. See `open-findings`, "Sessions and roles". Repos: `terracore-back` and `terracore-front`.
- [ ] **Drop the `Vacuna`, `RegistroVacunacion` and `DosisVacunacion` models and tables** (TODO #55). The code is gone (#283); only the models and their migrations remain. Needs the production row count first (see "Owner operations"). `Notification.Type.DOSIS_COMPLETADA` stays as a choice for old rows; nothing emits it.
- [ ] **`health_cost` of the batch** (today 0). `labor_cost` already adds the staff expenses linked to the batch and Enterprise splits `fixed_costs` and `variable_costs`; only `health_cost` is still 0 (checked 2026-12-06 in `api/finance/services.py`).
- [ ] **Labor in the cost and margin per crop** (mechanism to be defined). Today `crop_profitability` only adds `Crop.planting_cost`, `Crop.maintenance_cost` and the supplies of the linked batches. `Crop` has no labor field, `LoteCost.labor_cost` does not enter the per-crop calculation and `ProductionBatch.hours_worked` is informational only, so the margin per crop is overestimated (checked 2026-12-06, `f4e85bc`). No committed date.
- [ ] **Cattle reproductive control**: track the age of heifers to know when they are ready for service with the bull, plus the associated reproductive control. `Animal` already has `sex`, `mother`, `species`, `purposes` and `age` (computed text), but no reproductive status, service, gestation or calving, and no notification uses `birth_date` as a trigger (checked 2026-12-06, `f4e85bc`). Repos: `terracore-back` and `terracore-front`. No committed date.

## AI assistant (pending)

App assistant per plan, from the TerraCore AI assistants proposal. Not implemented; do not announce publicly as available. The landing chatbot lives in `terracore-page`, the guide assistant in `terracore-docs` and the chat UI in `terracore-front`.

**Models and providers (shared)**

- LLM: Anthropic API, Claude Sonnet 5.5 (`claude-sonnet-5-5`) for the app assistant; Claude Haiku 5.5 (`claude-haiku-5-5`) for the landing and the public guide.
- Embeddings: Voyage AI. Check its documentation for the current multilingual model when implementing.
- Keys only on the server (backend environment variables), never in the client or the repository.

**Availability per plan** (gating in the backend with `Tenant.plan`)

- Semilla: no assistant. The backend answers 403 and the front does not show the chat.
- Profesional: data assistant plus full-text search in the guide.
- Enterprise: data assistant plus semantic search in the guide (later phase).

**New Django app `assistant/`**

- Tool calling with Anthropic's official Python SDK (Claude Sonnet):
  - Tools call existing functions of `services.py` (finance, production, inventory, animals, health, crops, dashboard) as the authenticated user.
  - They respect `request.tenant`, `scope_to_permitted_facilities`, `operation_type` and the plan's Finance level.
  - Free-form SQL or queries outside the services are forbidden. At most 5 tool calls per message.
- Guide search:
  - One table of fragments in the backend's PostgreSQL, fed by a Celery task triggered by the `repository_dispatch` of `terracore-docs`: it downloads the published JSON, updates fragments by hash and deletes removed ones.
  - Profesional: PostgreSQL full-text search (`spanish` configuration, `tsvector` plus a GIN index).
  - Enterprise (later): a pgvector column in the same table, with Voyage AI embeddings computed by the same task only for changed fragments. Not a separate index.
- PDF reports: WeasyPrint with Django templates, generated in Celery, downloadable when done. Start with the Finance module. Numbers come from the services; the model only picks the period and filters, and may write a summary.
- History: `Conversation` and `Message` models with an FK to `Tenant`, UUID PK and tenant filtering.
- Consent per tenant:
  - Only a user with `role=admin` accepts or revokes. Stored on `Tenant`: the user who accepted, date and time, and terms version.
  - While there is no valid consent for the current terms version, every assistant endpoint answers 403.
  - The consent belongs to the tenant and stays if the admin who accepted leaves; a new terms version requires accepting again.
- Usage metering: one record per message and per PDF (tenant, user, input and output tokens, model, date) to enforce limits and compute costs.
- Tests: tenant isolation, gating by plan and `operation_type`, blocking without consent, limits reached, prompt injection trying to reach data of another tenant or facility.
- Legal: update the terms and the privacy policy for data processing by an AI provider (Anthropic), under Law 1581 of 2012.

**Proposed limits** (adjustable after measuring the real cost)

| Plan | Limits |
|---|---|
| Profesional | 400 messages per month per tenant, 40 per user per day, 20 PDFs per month per tenant, context of the last 10 turns, answer of at most 1,500 tokens, history kept 90 days |
| Enterprise | 2,000 messages per month per tenant (adjustable by contract), 150 per user per day, 100 PDFs per month per tenant, context of the last 20 turns, answer of at most 2,000 tokens, history kept 365 days |

- Tenant counters reset on its billing date. On reaching a limit, answer 429 with a clear message.
- Monthly spend limit set in the Anthropic console, with an alert at 80%.

## Engineering standards adoption (audit 2026-12-07)

Read-only audit of this repository against engineering-standards v1.14.1, taken on 2026-12-08 (UTC), rechecked on 2026-12-09 against `origin/dev`. Each item is a gap to close, normally through the repository's `Adopt engineering-standards` issue. Branch protection details (reviews, admins, push allowlist) could not be read and are not listed.

### Repo settings and metadata

- [ ] **License detected**: GitHub license `NOASSERTION`: LICENSE text is not the `templates/docs/licenses/PROPRIETARY` text (holder "Lúmina W S.A.S", own wording). Recopy the template.

### 1. Agent and git flow text

- [ ] **`AGENTS.md` points to `.agents/agent-standard.md`**: No `AGENTS.md`; only lowercase `agents.md` (Spanish) with no reference to `.agents/agent-standard.md`. Create `AGENTS.md` from `templates/agents/AGENTS.md`.
- [ ] **`CLAUDE.md` imports `@AGENTS.md` and `@.claude/shared-git-flow.md`**: `CLAUDE.md` imports only `@.claude/shared-git-flow.md`; no `@AGENTS.md`, no `@.agents/agent-standard.md`; not the template shape (Critical / Claude Code / Shared git flow).
- [ ] **Language English**: `CLAUDE.md`, `agents.md` and workflow comments (`codeql.yml`, `security.yml`, ) are in Spanish (agent standard "Language and writing").

### 2. Enforcement layers

- [ ] **Layer 1 hooks installed by `setup.sh`**: `package.json` has `@lumina-w/dev-standards: github:lumina-w/dev-standards#v0.6.0` but no `prepare`/`postinstall`; no `.devcontainer/install-standards.sh`. Nothing installs the hooks.
- [ ] **Code owner review on dev**: repo-sync log: `code owner review: waiting for a CODEOWNERS that covers /.github/workflows/`. Cause: `.github/CODEOWNERS` is `* @wavival`, not `templates/codeowners/CODEOWNERS`. Copy the template unchanged.

### 4. Pull request flow into dev

- [ ] **commitlint config current**: Resolves `@lumina-w/dev-standards` v0.6.0 (no `release` scope). Bump the package to the current release.
- [ ] **`validate-pr-base` caller**: `validate-pr-base.yml` types lack `auto_merge_enabled`.
- [ ] **CODEOWNERS from template**: See section 2 (`* @wavival`).
- [ ] **Claude Code Review**: `claude-code-review.yml` -> `agents/shared-claude-code-review.yml@v5`; fails (not skips) on `lumina-w-automerge[bot]` PRs (run `47942023656`), blocking promotion. Fix lives in `lumina-w/agents` (allowed bots / skip list).

### 5. Promotion and release

- [ ] **Promotion actually merging**: Runs `47944471038` (2026-12-07) and `47684914612` (2026-12-06) failed; PR #327 still open; non-green: `review / Claude Code Review` fail. stg unchanged since 2026-12-05.
- [ ] **stg/main workflows current**: stg and main `ci.yml`/`validate-pr-base.yml` call `lumina-w/agents/...@v4`; `.github/dependabot.yml` still on stg and main. Resolves once promotion runs.
- [ ] **`release.yml` -> `shared-release-flow.yml`**: Missing (v1.12.0 adoption). No tags `vX.Y.Z`/rc.
- [ ] **`images` job -> `shared-release-image-tags.yml`**: Missing (v1.13.0 adoption); repo publishes `ghcr.io/lumina-w/terracore-back`.

### 6. Delivery

- [ ] **Trivy severity and `.trivyignore`**: `cd.yml` fails on fixable CRITICAL only; the standard fails on fixable CRITICAL **and HIGH**. No `.trivyignore`.
- [ ] **`DEPLOY_ENABLED_STG` / `_PROD` gating**: Deploy jobs have no condition on these variables (checklist section 6); variables themselves not readable (403).

### 7. Container dependencies

- [ ] **`HEALTHCHECK` in image**: None in `api/Dockerfile` (only compose healthchecks).
- [ ] **Language version from `.python-version`**: `api/.python-version` feeds the Dockerfile and CI; `claude.yml` and `qa.yml` still pass `python_version: "3.14"` by hand.
- [ ] **`.devcontainer/devcontainer.json`**: Missing.

### 8. AI agents

- [ ] **Adopt issue sections resolved**: #380: 7 sections pending, none ticked; stale agent PR #374 (v1.9.0 recopy) is still open.

### 10. Environment and API reference

- [ ] **Hostnames**: the local stack uses the ports of `rules/environments.json` (api 8003, db 55430, redis 55431) but not `api.terracore.localhost`.
- [ ] **OpenAPI warnings and oasdiff**: `api/openapi.yaml` is committed and CI fails on drift, but drf-spectacular still reports warnings and errors (unresolved type hints, no extension for `JWTAuthenticationWithUser`, operationId collisions), so the scripts run without `--fail-on-warn`; no oasdiff breaking-change check yet.

### Documentation standard

- [ ] **README.md template / title / description**: Opens `# TerraCore • API`; docs_check: must open with `# TerraCore Backend` and repeat the description.
- [ ] **AGENTS.md**: Missing (see section 1).
- [ ] **SECURITY.md**: Missing.
- [ ] **LICENSE**: See repo settings (not template).
- [ ] **CHANGELOG.md**: Missing.
- [ ] **`docs/architecture.md`, `docs/runbooks/`**: Both missing (docs_check "required for a backend repository").
- [ ] **Table of contents**: `docs_toc.py` reports files without a table of contents (CLAUDE.md, README.md, agents.md, api/docs/API.md, deploy/DEPLOYMENT.md, api/docs/PRODUCTION_READINESS.md).
- [ ] **Stray files**: `tmp/pr-check.txt` committed on dev.

### Security testing

- [ ] **DAST baseline after stg deploy + full weekly vs stg, signed in**: No `shared-dast-zap.yml` caller, no `.zap/`, no test account wiring.

## Monorepo migration

TerraCore becomes one repository with `api/`, `web/`, `ui/`, `page/`, `docs/` and `deploy/` (`docs/engineering-standard/monorepo-standard.md` in `lumina-w/engineering-standards`). All of it lands on the branch `chore/monorepo-prep` and in one pull request, opened only when every phase is done. Started 2026-12-12 by the owner's decision.

Done on the branch: api on uv (`api/pyproject.toml`, `api/uv.lock`), `backend/` renamed to `api/`, deploy files gathered in `deploy/`, unified `ci.yml` with `gate`, `cd.yml` and `release.yml`, workspace root (pnpm 11, Turborepo, lefthook, root scripts), `web/` imported from `terracore-front` (tip `27fff86` of `dev`, history since 2026-11-12) on pnpm and Node 24, image `terracore-web` built and deployed by `cd.yml` next to the api, `deploy-on-dispatch.yml` removed; `page/` and `docs/` imported from `terracore-page` (tip `f72a3b3`) and `terracore-docs` (tip `4042cf8`) into the same workspace and lockfile, with `page / verify`, `docs / verify` and `workspace / audit` in CI. `ui/` is `@terracore/ui` 0.1.0: the 46 generic components of `web/src/components` (atoms and molecules), `cn`, `useEscapeToClose`, the Tailwind theme and the design specs, with `#ui/*` subpath imports, Storybook on 6019 and `ui / verify` in CI; web imports them from `@terracore/ui/...` and its image copies `ui/`.

- [ ] **`web/` follow-ups**: its docs still call the api `terracore-back` in places; `web/Dockerfile` has no non-root user or `HEALTHCHECK`; `pnpm-lock.yaml` was resolved from the version ranges of `web/package.json`, not converted from `package-lock.json`, so some transitive versions differ from the last npm build.
- [ ] **`ui/` follow-ups**: the Storybook is not attached to the `ui-v*` release; everything else is in [UI library](#ui-library).
- [ ] **`page/` and `docs/` follow-ups**: the Lighthouse workflow of `terracore-page` was not carried over; `pnpm-lock.yaml` was resolved again for the whole workspace, so versions can differ from each repository's own lockfile; "edit this page" and `repository` links still to check against the new repository name.
- [ ] **Security scans of the JavaScript code**: `codeql.yml` analyses only `python`; web, ui, page and docs have no CodeQL run in this repository yet (the old repositories had their own).
- [ ] **Versions**: `api-v0.1.0` on the commit of `v0.1.0-backend-stable` (1.0.0 on its first release to `main`), `web-v0.1.0`, `page-v0.0.1`, `docs-v0.0.1`, `ui-v0.1.0`.

Inventory of what the merge has to carry over:

| What | terracore-back | terracore-front | In the monorepo |
|---|---|---|---|
| Actions secrets | `AUTOMERGE_APP_PRIVATE_KEY`, `CLAUDE_CODE_OAUTH_TOKEN`, `GITLEAKS_LICENSE` (organization) | the same three, plus `TERRACORE_BACK_DISPATCH_TOKEN`, `VITE_API_URL`, `VITE_GOOGLE_OAUTH_CLIENT_ID`, `VITE_WOMPI_PUBLIC_KEY`, `VITE_WOMPI_BASE_URL` | The `VITE_*` values move to the `staging` and `production` Environments here; `TERRACORE_BACK_DISPATCH_TOKEN` is deleted with the dispatch. `RELEASE_APP_PRIVATE_KEY` (organization) is new for `release.yml` |
| Actions variables | `TERRACORE_REPO_PATH`, `TERRACORE_STG_REPO_PATH` | none | No longer read by any workflow: delete |
| Environments | `staging`, `production` | `Staging`, `production` | `staging`, `production` |
| VPS env files | `BACK_IMAGE_TAG(_STG)`, `FRONT_IMAGE_TAG(_STG)` in `deploy/.env(.stg)` | none | Same names; no collision |
| Images | `ghcr.io/lumina-w/terracore-back` | `ghcr.io/lumina-w/terracore-front` | `terracore-api`, `terracore-web` (new packages: Actions write access and the `deploy` read token) |
| Hosting | Hostinger VPS (compose `terracore-prod`, `terracore-stg`) | same VPS, container `front` | unchanged; `page` and `docs` are Vercel projects to relink (Root Directory) |

Depends on the owner (GitHub settings and the VPS, nothing an agent can do):

- [ ] Required checks on `dev`, `stg` and `main`: replace `ci / Lint & test (pytest)`, `ci / Docker build (backend)` and `ci / gate` with `gate`.
- [ ] Before the first push to `stg`: the steps of `deploy/DEPLOYMENT.md § Deploy runner` ("Moving to the monorepo layout").
- [ ] Vercel: point the `terracore-page` and `terracore-docs` projects at this repository with Root Directory `page` / `docs` (install runs at the workspace root; "Ignored Build Step": `npx turbo-ignore`).
- [ ] Close or rebase the open pull requests of the four repositories and turn Renovate off in the three that are archived.
- [ ] Rename the repository to `terracore` once the pull request reaches `main`; archive `terracore-front`, `terracore-page` and `terracore-docs`.

## UI library

`ui/` (`@terracore/ui`) adopts the React Design System Standard as amended on 2026-12-13 (`docs/engineering-standard/react-design-system-standard.md` in `lumina-w/engineering-standards`, read at v3.1.3; sections 1 to 10 and 12 apply to a library inside a monorepo). All of it lands on the branch `feature/ui-design-system` and in one pull request into `dev`, opened only when every phase is done; each phase is committed and pushed on its own. Started 2026-12-13 by the owner's decision.

Owner decisions: the library ships light and dark tokens from the first token commit, and the app keeps dark mode off until the owner approves it on the Storybook; a Figma library is created from the code, with the same names, so one maps to the other exactly.

Local catalog: Storybook at `http://ui.terracore.localhost:6019`, run in Compose from the `dev` stage of `ui/Dockerfile` with `ui/` bind-mounted, so an edit shows at once (`pnpm run ui:up`, logs with `pnpm run ui:logs`).

### Phases

- [x] **1. Inventory and starting status** (sections 1, 3 and 7): the tables below; `tool-type-icon` and `kpiStatus` moved to `web/`, `useEscapeToClose` to `src/lib/`, `avatar` and `native-select` deleted; the 9 existing stories carried the `experimental` tag (all of them left with phase 3b). No new stories: they are written per component in phases 5 and 6, on the tokens of phase 3, with every variant, size and state and their `play` functions.
- [ ] **2. Tooling, gates and container** (the Dockerfile with its four stages and the Compose service are done) (sections 2, 8 and 12): scripts `test:coverage` (80% lines, functions and statements, 75% branches), `test:stories`, `test:a11y`, `test:visual`, the token checks and `pnpm pack --dry-run`; Storybook `addon-themes` and `addon-vitest`; Playwright with axe (WCAG 2.2 AA) and `toHaveScreenshot`; ESLint `jsx-a11y` strict; a Dockerfile with `deps`, `dev`, `build` and `runtime`; Storybook in Compose, listening on every interface in the container and published on `127.0.0.1:6019`; `ui / verify` runs every gate. Visual baselines are generated only inside the `dev` image.
- [x] **3. Foundations** (sections 4 and 6.1): `src/tokens/tokens.tokens.json` in the DTCG 2025.10 format with primitive and semantic tiers, a `$description` on every token but the palette; custom properties named `--terracore-<category>-<role>`; `tokens.css`, `theme.css` and the TypeScript types generated from it; colour, typography, spacing, radius, shadow, motion, z-index and breakpoints; light, dark and system preference with `color-scheme`; `prefers-reduced-motion`; the contrast pairs are built from the roles (every text role on every background it can sit on, every "on" colour on its fill, every state text on its soft fill, every non-text colour on every surface), not picked, and pass in both modes; a test fails when a component references a primitive; `Foundations/` MDX pages, each block fixed to its own mode (an MDX page renders no story, so the toolbar theme never reaches it), breakpoints on the Spacing page. Done on 2026-12-14: 188 tokens. `forced-colors` is per component (phases 5 and 6): the Elevation page states the rule.
- [x] **3b. Library emptied to its foundations** (owner's decision, 2026-12-14): the old components, their 9 stories and the hand-written theme are out of `ui/`, to be rebuilt from scratch on the tokens in phases 5 and 6. So that `web` keeps building and looks the same, they moved to `web/src/components/legacy-ui/` and `web/src/styles/legacy-theme.css`, which phase 8 deletes. `ui/` holds the tokens, the Foundations pages and `cn`.
- [ ] **4. Figma, foundations** (section 10): Figma variables with the names, tiers and modes of the tokens. Needs the owner signed in to the Figma connector and the target file.
- [ ] **5. Atoms** (sections 5, 6 and 7): the component API (`variant`, `size`, plain boolean props, `on<Event>`, `ref` as a prop, `className` through `cn`, `asChild`, one root element); Radix UI under every widget with focus management; semantic tokens only; per component, a story for every variant, size and state, the Docs page with its nine sections, unit, SSR and interaction tests, axe in light and dark. Target: every atom `beta`. Their Figma components are created when the layer closes. Built on 2026-12-14 in `ui/src/atoms/` (20 Docs pages, 139 stories, tests per atom), taken from the app as it is used there: Button, IconButton, TextAction, Icon, Spinner, brand icons, Badge, CountBadge, StatusDot, Chip, TypeIconChip, Input, Label, Checkbox and Switch (Radix), Divider, UserPhoto, Swatch, Skeleton and Heading / Text / Eyebrow. They stay `experimental` until phase 2 runs their `play` functions (`addon-vitest`) and axe in both modes, then move to `beta`. The foundations grew first (section 3.5): control heights, the icon scale and stroke, radius roles (`control` 10, `control-sm`, `mark`, `tile`, `overlay`; `badge` is a pill), the text styles of actions, field labels, badges and counters, `danger-solid`, `fg-accent`, and the grid unit as Tailwind's `--spacing`; a test fails on an arbitrary value, a default palette colour or a literal colour in a component. Owner decisions (2026-12-14): atoms use only the foundation tokens; the rest is the agent's call. Normalizations taken: one modal title size (20 px, `heading`), eyebrow tracking 0.08 em, red required asterisk, button `lg` 48 px and `fab` radius 14, user photos on five sizes, type tiles on the semantic tones, one spinner and one counter style, a focus ring on `TextAction`, a pulse instead of the shimmer. Foundations fix the same day, approved by the owner: `focus-inverse` for controls on the inverse surface, the icon sizes moved to `space.icon-*`, `radius.badge` and `radius.pill` merged into `radius.round`, `danger-solid` renamed `danger-action`, `overline-wide` renamed `divider-label`, `badge` merged into `action-xs` and the field labels made aliases of `action-sm` / `action-xs`, disabled colour roles instead of opacity, denser dark shadows with a ring, Tailwind's default scales reset in `theme.css`, `duration-*` and `z-*` utilities, the fonts served from the package (`./fonts.css`), and a test that fails on a value written by hand in a Foundations page. The `Button` variant keeps the name `danger-solid` until the atoms pass. `SaveButton`, `DeleteButton`, `CancelButton`, `ExitButton` and `ModalCloseButton` stay in `web/` as wrappers of `Button` (their labels are product copy), shown on the Button Docs page.
- [ ] **6. Molecules**: the same; more than three optional regions become composed parts.
- [ ] **7. Organisms and templates** (sections 1 and 3): `src/organisms/` and `src/templates/`; the generic pieces of `web/src/components/` move up. A component that does not exist today needs its proposal issue and the owner's approval before it is built.
- [ ] **8. Consumers** (section 1, "Using the library in a product"): `web` without local look-alikes (`web/src/components/legacy-ui/` and `web/src/styles/legacy-theme.css` deleted), loose values or the old token aliases; `page` on Tailwind 4 with the library tokens; `docs` on `tokens.css`.
- [ ] **9. Close** (sections 7, 9 and 10): manual keyboard and screen reader review recorded in the pull request; visual baselines; `forced-colors` and reduced motion checked; Figma Code Connect per component; components to `stable`; `ui/CHANGELOG.md`; the single pull request.

### Inventory of `ui/` (2026-12-13)

46 component files at the start; after phase 1, 43, with 9 stories and 1 test. Every component starts `experimental`: none has a story for every variant and state yet, which `beta` requires. "Uses" is the number of files of `web/` that import it.

| Layer | Component | Uses | Stories | Phase 1 to 6 action |
|---|---|---|---|---|
| atom | `action-buttons` | 32 | no | Keep; rename props to the standard API |
| atom | `auto-height` | 1 | no | Keep; layout primitive |
| atom | `badge` | 36 | yes | Keep |
| atom | `brand-icons` | 2 | no | Keep under icons |
| atom | `button` | 60 | yes | Keep; add `asChild` |
| atom | `checkbox` | 9 | yes | Rebuild on Radix |
| atom | `chip` | 14 | no | Keep |
| atom | `divider` | 2 | yes | Keep |
| atom | `field-rule` | 1 | no | Keep |
| atom | `icon-button` | 20 | no | Keep; accessible name required by its type |
| atom | `icon` | 107 | no | Keep |
| atom | `info-tip` | 16 | no | Rebuild on Radix Tooltip or Popover (hand-made focus and DOM code) |
| atom | `input` | 28 | yes | Keep |
| atom | `label` | 7 | no | Keep |
| atom | `password-toggle` | 3 | no | Keep |
| atom | `popover` | 9 | no | Rebuild on Radix Popover (hand-made focus and DOM code) |
| atom | `swatch` | 1 | no | Keep |
| atom | `switch` | 4 | yes | Rebuild on Radix |
| atom | `text-action` | 25 | no | Keep |
| atom | `type-icon-chip` | 4 | no | Keep |
| atom | `user-photo` | 7 | no | Keep; reads `window` during render, fix for SSR |
| molecule | `chart-legend` | 6 | no | Keep |
| molecule | `chart-placeholders` | 9 | no | Keep |
| molecule | `chart-tooltip` | 22 | no | Keep |
| molecule | `collapse` | 3 | no | Rebuild on Radix Collapsible |
| molecule | `empty-state` | 37 | yes | Keep |
| molecule | `form-grid` | 18 | no | Keep |
| molecule | `form-validity` | 5 | no | Keep |
| molecule | `inline-prompt` | 1 | no | Keep |
| molecule | `input-group` | 10 | no | Keep |
| molecule | `list-row` | 4 | no | Keep |
| molecule | `modal-close` | 16 | no | Folds into the Dialog of phase 7 |
| molecule | `more-actions-menu` | 5 | no | Rebuild on Radix Dropdown Menu |
| molecule | `notice` | 29 | yes | Keep |
| molecule | `page-header` | 13 | yes | Keep |
| molecule | `page-tabs` | 2 | no | Rebuild on Radix Tabs |
| molecule | `required-note` | 1 | no | Keep |
| molecule | `screen-header` | 8 | no | Keep |
| molecule | `search-field` | 23 | no | Keep |
| molecule | `segmented` | 13 | no | Rebuild on Radix Toggle Group |
| molecule | `selected-list` | 1 | no | Keep |
| molecule | `step-label` | 2 | no | Keep |
| molecule | `summary-cards` | 21 | no | Keep |

Done in phase 1: `tool-type-icon` (tool types) and `lib/kpiStatus` (product rules for KPI colours) moved to `web/`; `hooks/useEscapeToClose` moved to `src/lib/` and goes away once the overlays are on Radix; `avatar` and `native-select` (no user in `web/`) deleted. `colors_and_type.css`, the `*-spec.md` files and `tailwind.config.snippet.js` were the input of phase 3 and were deleted once the token source replaced them; what they still held for later phases is under "Behaviour carried over from the design specs" below.

Gaps against the standard found across the components, fixed in phases 5 and 6:

- Visible and accessible strings fixed inside components instead of props (sections 3.2 and 5.5): `'Todos'` (`chip`), `'Guardar cambios'`, `'Eliminar'`, `'Cancelar'` and `'Faltan datos por llenar.'` (`action-buttons`), `'Cerrar'` (`modal-close`), `'Mostrar contraseña'` and `'Ocultar contraseña'` (`password-toggle`), `'Paso X de Y'` (`step-label`), `'(opcional)'` (`label`). `input-group` also carries product copy (module prefixes, `HER-001`), which is business coupling and moves to `web/`.
- An `as` prop in `screen-header` (section 5.4 allows only `asChild`).
- `forwardRef` in 3 components (section 5.3: `ref` is a regular prop in React 19).
- Colours named by appearance (`bg-white`, `text-white`) in 17 files (section 4.3: names describe a role).
- Package exports are `./atoms/*`, `./molecules/*` and `./lib/*` instead of `.`, `./tokens.css`, `./theme.css` and `./styles.css` (section 3.4).

### Inventory of `web/src/components/` (2026-12-13)

Proposed for the library (phase 7 unless noted; the owner approves the list before any of it is built):

| Target layer | From `web/src/components/` | Note |
|---|---|---|
| atom (phase 5) | `ui/skeleton`, `ui/number-input`, `ui/phone-input`, `shared/DirtyIndicator`, `shared/two-lines` | Generic, no product imports |
| molecule (phase 6) | `shared/Pagination`, `shared/MultiSelect`, `shared/SortControl`, `shared/ExpandableNote`, `shared/HistoryNotice`, `shared/RuleList`, `shared/PageLoader`, `shared/Toaster`, `shared/PeriodBar`, `molecules/combo-input`, `molecules/info-card`, `molecules/section-card`, `molecules/chart-filter-bar`, `molecules/mobile-list-filters`, `molecules/status-screen` | `MultiSelect` and `combo-input` on Radix |
| molecule (phase 6) | `shared/form-fields` | 514 lines: split into one field component each |
| organism | `molecules/modal-layer`, `modal-frame`, `modal-shell`, `dialog-card`, `detail-modal`, `delete-confirm-modal` | One Dialog and one confirm dialog on Radix Dialog replace the six |
| organism | `shared/DataTable`, `shared/SortableTh`, `shared/ListPanel` | 865 and 526 lines: the largest pieces |
| organism | `molecules/donut-chart`, `molecules/series-chart`, `molecules/kpi-card` | `series-chart` brings `recharts` into the library: owner decision |
| template | The shell of `layout/AppLayout`, `layout/SidebarNav`, `layout/MobileNav` | Only the frame; navigation data and the router stay in `web/` |

Stay in `web/` as product compositions, because they read the router, a context, a service or a product feature: `ActivateLicenseModal`, `AppSection`, `CsvImportModal`, `document-field`, `ErrorBoundary`, `ErrorScreen`, `ExportButton`, `ExportLockedModal`, `FacilityLockTooltip`, `FacilityRequiredModal`, `GlobalSearch`, `GooglePasswordBanner`, `ImportAnimation`, `ImportButton`, `importCommon`, `ImportExportButton`, `ImportSpecTable`, `LocationField`, `LockedFeature`, `NeedsConnectionModal`, `NotificationBell`, `OfflineBanner`, `OnboardingGuide`, `PastDueModal`, `PlanBlockedToast`, `PlanLimitModal`, `ProfileModal`, `ScopeBadge`, `SyncRejections`, `TeamBanner`, `TenantInactiveScreen`, `TourFooter`, `TrialBlockModal`, `type-chips`, `UpgradeAction`, `VerificationSection`, the four type icons of `ui/`, `ui/status-banner`, the route guards and `HeaderFacilityPicker` and `LogoutConfirm` of `layout/`, `molecules/created-at-field`, `form-modal`, `module-actions` and `type-items`, and the folders `animals/`, `billing/`, `crops/`, `dashboard/`, `Insumos/`, `SaludAnimal/` and `supplies/`. Phase 8 rewrites them on library components, with no styles of their own.

### Behaviour carried over from the design specs

The deleted `ui/components-spec.md`, `molecules-spec.md` and `organisms-spec.md` described components before the tokens existed. Their sizes and colours are superseded by the tokens; the behaviour below is what each later phase still has to cover. It is input, not approved scope: the owner approves the list of each phase first.

- **Atom (phase 5): `RadioGroup` on Radix Radio Group.** Arrow keys move and select inside the group, one tab stop, label from `Label`, `invalid` and `disabled` like `Checkbox`.
- **Molecule: field group** (label, control, help text, error). An error replaces the help text, sets `invalid` on the control and links both texts with `aria-describedby`; `required` shows the mark after the label but does not add the HTML attribute (the caller decides); an optional hint sits at the right of the label row. A form-library variant reads the error of its field from the form state.
- **Molecule: button group.** A toolbar of buttons with the inline gap, and a segmented control (single choice, arrow keys, Enter or Space to select) that is the `segmented` rebuild on Radix Toggle Group listed above.
- **Molecule: card** with header (title, description), body and footer parts.
- **Molecule: search bar.** Enter submits, every key reports the value, Esc clears it when clearable, the debounce stays with the caller, and optional filters sit in a row after the field.
- **Molecule: toast.** At most four stacked, the rest queued; hovering any toast pauses every timer; a close button always visible; an optional text action; enter and exit motion from the motion tokens.
- **Organism: dialog.** Header (title, description), body and footer; sizes `sm` to `xl`; Esc and the overlay close it unless a critical flow turns that off; initial focus and scroll lock; a destructive variant and an imperative `confirm()` that resolves to true or false.
- **Organism: data table.** Sort per column with a three-state indicator, pagination (first, last, current and neighbours, page sizes), loading rows of `Skeleton`, an empty state, an error banner over the last data, row selection with a mixed header checkbox and bulk actions that replace the toolbar while rows are selected, and a click handler per row.
- **Organism: multi-step form.** Named steps, sections of fields inside each step, the action row at the end.
- **Template: app shell.** A top bar (sidebar toggle, title, a free slot for search, notifications and the user menu; a shadow once the page scrolls) and a sidebar (brand, grouped items, user card; active item from the router; collapsed mode with icons and tooltips; a drawer under the `md` breakpoint that closes on Esc or on choosing an item).

### Waiting on the owner for the library

- [ ] Approve the list "Proposed for the library" above, and whether `recharts` enters the library.
- [ ] Sign in to the Figma connector and name the team and file for the library (phase 4).
- [ ] Review the Storybook in dark mode before the app offers it.
- [ ] Approve two colour changes the contrast test forced: `color.success` (icons and dots) moves from emerald 500 (`#10b981`, 2.5:1 on white) to emerald 600 (`#059669`), and `color.warning` from yellow 500 (`#eab308`) to yellow 700 (`#a16207`), so both reach 3:1. `web` keeps the old values until phase 8.
- [x] Icon sizes: decided 2026-12-14 (foundations fix approved by the owner). They are spacing tokens (`space.icon-xs` to `icon-xl`) and the set and stroke live in the `co.luminaw.icons` extension of the token file, since the standard's token categories have no icon category.
- [ ] Hand over a vector (SVG) logo and a version for dark backgrounds: the Brand page has only the PNG and says not to place it on a dark surface.
- [ ] Decide where the product chip tones go (animal, crop, supply, tool, money and categorical colours of `web/src/styles/legacy-theme.css`): they encode product categories, so the library would leave them to `web`.
- [ ] Accept one convention of the token file: DTCG 2025.10 has no modes inside a token file, so the dark value of each semantic colour sits in `$extensions["co.luminaw.modes"].dark`, which `scripts/build-tokens.mjs` reads.
- [ ] Review the contrast fixes of 2026-12-14 (the pairs are now built from the roles): `fg-subtle` light and `border-strong` light on a darker neutral 500 (`#626964`), `accent-hover` light on amber 500, `accent-subtle` dark on a new amber 900 (`#33210a`), `idle` on slate 600 / slate 400, `border-strong` dark on neutral 400.
