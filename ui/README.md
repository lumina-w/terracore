# @terracore/ui

TerraCore design system: the design tokens, their Storybook pages and, phase by phase, the React
components of the app. It is a private workspace package, consumed with `workspace:^` and never
published; releases are tagged `ui-vX.Y.Z`.

## Use

```ts
import { Button } from '@terracore/ui/atoms/button'
import { cn } from '@terracore/ui/lib/cn'
```

```css
@import 'tailwindcss';
@import '@terracore/ui/tokens.css' layer(base);
@import '@terracore/ui/theme.css';
```

```ts
// Once, in the app entry: Inter and JetBrains Mono, served from the package.
import '@terracore/ui/fonts.css'
```

`theme.css` replaces Tailwind's default scales (colours, fonts, text sizes, radius, shadows,
easings, breakpoints) with the tokens, so `bg-red-600` or `rounded-lg` produce nothing. It also
adds `duration-*` and `z-*` utilities from the motion and layer tokens.

Today the package holds the foundations (tokens and their Storybook pages), the atoms and `cn`.
The components are rebuilt on the tokens one atomic layer at a time (`api/docs/roadmap.md § UI
library`); until then `web` keeps its own copy of the old ones and of the old theme in
`web/src/components/legacy-ui/` and `web/src/styles/legacy-theme.css`.

A component composes semantic tokens and nothing else: no primitive token, no arbitrary value
(`h-[46px]`), no Tailwind palette colour (`bg-red-600`) and no literal colour; `tokens.test.ts`
fails on any of them. Layout geometry uses Tailwind's numeric spacing, which is a multiple of the
grid unit token. A missing value is added to the foundations first.

The brand icons and logo files (favicons, PWA, maskable and Apple icons, `logo-*.webp`,
`og-image.png`) are generated from one master, `src/brands/terracore/source/logo.png`, into
`src/brands/terracore/generated/`, exported as `@terracore/ui/brands/terracore/<file>`. web, page
and docs do not keep their own copies: their `scripts/copy-brand.mjs` calls `copyBrand` from
`@terracore/ui/brands/copy` before `dev` and `build`, which copies the set into their `public/`
(gitignored there), so the URLs stay `/favicon.ico`, `/icon-192.png` and so on.

The consumer compiles the sources: there is no build output. Inside the package, files import each
other through the `#ui/*` subpath imports of `package.json` (ESLint rejects relative imports).

## Layout

| Path | What lives there |
|---|---|
| `src/atoms/` | The atoms: per component its `.tsx`, `.stories.tsx`, `.mdx` (Docs page) and `.test.tsx` |
| `src/lib/` | `cn` (the class name joiner, which knows the token names), shared class fragments (`styles.ts`), `initials.ts` |
| `src/tokens/tokens.tokens.json` | The design tokens, the single source (DTCG 2025.10): primitive and semantic tiers, light and dark |
| `src/styles/tokens.css`, `src/styles/theme.css`, `src/tokens/tokens.ts`, `src/tokens/theme-names.ts` | Generated from the source by `pnpm run tokens:build`; never edited by hand |
| `src/tokens/contrast.ts` | The WCAG contrast pairs the tests check, built from the semantic roles |
| `src/styles/fonts.css` | The font faces (`@fontsource`), exported as `./fonts.css` |
| `src/brands/terracore/` | `source/logo.png`, the master logo, and `generated/`, the files `pnpm run brand:build` makes from it (sizes and backgrounds in `scripts/build-brand.mjs`); never edited by hand |
| `src/foundations/` | The Foundations pages of the Storybook (Colors, Typography, Spacing, Shape, Elevation, Motion, Iconography, Brand) |

## Commands

From the repository root, after `pnpm install`:

| Task | Command |
|---|---|
| Storybook | `pnpm run ui:up`: Compose, `dev` stage of `ui/Dockerfile`, at http://ui.terracore.localhost:6019 with live reload (`pnpm run ui:logs`). `pnpm --filter @terracore/ui run dev` runs it on the workstation instead |
| Lint, format, types | `pnpm --filter @terracore/ui run lint`, `format:check`, `typecheck` |
| Tests | `pnpm --filter @terracore/ui run test` |
| Story, accessibility and visual tests | `test:stories` (every story rendered in Vitest), then, after `storybook:build`, `test:a11y` (axe, WCAG 2.2 AA, both themes) and `test:visual` (baselines in `e2e/__screenshots__`, light, dark and, for the components at rest and focused, `forced-colors: active`; `test:visual:update` rewrites them). Run them in the `dev` image of `ui/Dockerfile`, which carries Chromium, so the baselines match |
| Package contents | `pnpm --filter @terracore/ui run pack:check` |
| Static Storybook | `pnpm --filter @terracore/ui run storybook:build` |
| Tokens | `pnpm --filter @terracore/ui run tokens:build` after editing `tokens.tokens.json`; `tokens:check` fails when a generated file is stale (the tests run it too) |
| Brand assets | `pnpm --filter @terracore/ui run brand:build` after changing the master logo or the `color.bg` token; `brand:check` fails when a generated file is stale (the tests run it too) |
