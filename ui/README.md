# @terracore/ui

TerraCore design system: the design tokens, their Storybook pages and, phase by phase, the React
components of the app. It is a private workspace package, consumed with `workspace:^` and never
published; releases are tagged `ui-vX.Y.Z`.

## Use

```ts
import { cn } from '@terracore/ui/lib/cn'
```

```css
@import 'tailwindcss';
@import '@terracore/ui/tokens.css' layer(base);
@import '@terracore/ui/theme.css';
```

Today the package holds only the foundations (tokens and their Storybook pages) and `cn`. The
components are rebuilt on the tokens one atomic layer at a time (`api/docs/roadmap.md § UI library`);
until then `web` keeps its own copy of the old ones and of the old theme in
`web/src/components/legacy-ui/` and `web/src/styles/legacy-theme.css`.

The consumer compiles the sources: there is no build output. Inside the package, files import each
other through the `#ui/*` subpath imports of `package.json` (ESLint rejects relative imports).

## Layout

| Path | What lives there |
|---|---|
| `src/lib/cn.ts` | `cn`, the class name joiner |
| `src/tokens/tokens.tokens.json` | The design tokens, the single source (DTCG 2025.10): primitive and semantic tiers, light and dark |
| `src/styles/tokens.css`, `src/styles/theme.css`, `src/tokens/tokens.ts` | Generated from the source by `pnpm run tokens:build`; never edited by hand |
| `src/tokens/contrast.ts` | The WCAG contrast pairs the tests check, built from the semantic roles |
| `src/foundations/` | The Foundations pages of the Storybook (Colors, Typography, Spacing, Shape, Elevation, Motion, Iconography, Brand) |
| `colors_and_type.css`, `*-spec.md`, `tailwind.config.snippet.js` | Design system reference (tokens and component specs) |

## Commands

From the repository root, after `pnpm install`:

| Task | Command |
|---|---|
| Storybook | `pnpm run ui:up`: Compose, `dev` stage of `ui/Dockerfile`, at http://ui.terracore.localhost:6019 with live reload (`pnpm run ui:logs`). `pnpm --filter @terracore/ui run dev` runs it on the workstation instead |
| Lint, format, types | `pnpm --filter @terracore/ui run lint`, `format:check`, `typecheck` |
| Tests | `pnpm --filter @terracore/ui run test` |
| Static Storybook | `pnpm --filter @terracore/ui run storybook:build` |
| Tokens | `pnpm --filter @terracore/ui run tokens:build` after editing `tokens.tokens.json`; `tokens:check` fails when a generated file is stale (the tests run it too) |
