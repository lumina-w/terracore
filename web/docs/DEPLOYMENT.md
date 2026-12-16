# Deployment Guide

Last updated: 2026-11-17

## Hostinger VPS (staging and production)

The app ships as a Docker image (`web/Dockerfile`, nginx serving `dist/`, built
with the repository root as context) and runs on the same Hostinger VPS as the
api. There is no static-hosting provider.

### Pipeline

1. A PR merges into `stg` or `main` (never a direct push; see the root `CLAUDE.md`).
   The tests ran on the pull request (`web / verify` in `ci.yml`), not again here.
2. The `web-publish` job of the root `cd.yml` builds the image with the four `VITE_*`
   values as build-args, scans it with Trivy (fails on any fixable CRITICAL) and pushes
   `ghcr.io/lumina-w/terracore-web` with a single tag: `stg-<full commit sha>` or
   `main-<full commit sha>`.
3. The `deploy` job of the same run deploys the api and web digests together on the
   VPS (`deploy/DEPLOYMENT.md § Web image deploys`).

### Build-time variables

`VITE_*` values are baked into the bundle at build time, so they are GitHub
Actions secrets used as Docker build-args, not runtime env:

| Variable                      | Production                                                                                | Staging                                                                        |
| ----------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `VITE_API_URL`                | `/api/v1` (same host as the app; `terracoreapp.co` is the landing)                        | `https://stg.terracoreapp.co/api/v1`                                           |
| `VITE_GOOGLE_OAUTH_CLIENT_ID` | Google OAuth client with `https://app.terracoreapp.co` as an authorized JavaScript origin | a client with `https://stg.terracoreapp.co` as an authorized JavaScript origin |
| `VITE_WOMPI_PUBLIC_KEY`       | `pub_prod_*`                                                                              | `pub_test_*`                                                                   |
| `VITE_WOMPI_BASE_URL`         | the Wompi production API                                                                  | the Wompi sandbox API                                                          |

`web-publish` is bound to the GitHub Environment of the branch: `staging` on `stg`,
`production` on `main`. Each Environment holds its own four secrets.

The staging column is a requirement, not a record of what is set: GitHub does not show a
secret's value again. A staging bundle built with the production `VITE_API_URL` makes
the staging UI call the production API, which the browser then blocks (CORS) or, worse,
lets through. Check what a published bundle really carries, on the VPS, printing only
domains and key prefixes (`terracore-stg-front` for staging, the production front
container for production):

```bash
D=/usr/share/nginx/html
docker exec terracore-stg-front sh -c "grep -rhoE 'https://[A-Za-z0-9.-]*terracoreapp\.co[A-Za-z0-9/._-]*' $D | sort | uniq -c"
docker exec terracore-stg-front sh -c "grep -rhoE 'pub_(test|prod)_|(sandbox|production)\.wompi\.co' $D | sort | uniq -c"
```

Checked this way on 2026-09-30: the staging bundle calls `https://stg.terracoreapp.co`
and carries a `pub_test_` key and `sandbox.wompi.co`; the production one carries
`https://app.terracoreapp.co/`, a `pub_prod_` key and `production.wompi.co`. Both bundles
also contain `https://app.terracoreapp.co/` in `index.html` and `robots.txt` (canonical,
Open Graph, sitemap), so staging presents production's address to a crawler.

### Manual runs

Running `CD` by hand (`workflow_dispatch`) on `stg` or `main` builds and deploys both
images of that commit. To put an older web image back, run
`bash deploy/deploy.sh web=sha256:<digest>` (or `deploy-stg.sh`) as `deploy` on the VPS.

### What's Included

- `nginx.conf` (inside the image): SPA fallback (`try_files … /index.html`),
  immutable cache for hashed `/assets/`, `no-cache` for `index.html` and the PWA
  service worker `sw.js`.
- Security headers (CSP, HSTS, X-Frame-Options, X-Content-Type-Options) are set by
  the VPS reverse proxy, in `deploy/nginx/nginx.prod.conf` (and
  `nginx.stg.conf`), not in `web/`.
- Root `.github/workflows/ci.yml`: `web / verify` (lint, format, typecheck, test, build),
  a build-only Docker check and a gitleaks scan on every PR.

### Verify Deployment

- `https://app.terracoreapp.co/ingresar` → page loads (production)
- `https://stg.terracoreapp.co/ingresar` → page loads (staging; its `assets/index-*.js`
  differs from the production one, which proves the hostname reaches the staging nginx)
- DevTools → Network → response headers include `content-security-policy`
- DevTools → Console → zero CSP violations

### Troubleshooting

| Symptom                      | Fix                                                              |
| ---------------------------- | ---------------------------------------------------------------- |
| Blank screen after deploy    | Stale lazy chunk; hard refresh (Ctrl+Shift+R)                    |
| Login redirect loop          | Backend not returning valid token or CORS blocked                |
| 404 on deep links            | SPA fallback missing in `nginx.conf` (`try_files`)               |
| API calls hit wrong host     | `VITE_API_URL` is `/api/v1` or a full URL; don't double `/api`   |
| CSP violation in the console | Update the CSP in `deploy/nginx/nginx.prod.conf` |
