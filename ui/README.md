# @terracore/ui

TerraCore design system: the generic React components and the Tailwind v4 theme of the app,
extracted from `web/`. It is a private workspace package, consumed with `workspace:^` and never
published; releases are tagged `ui-vX.Y.Z`.

## Use

```ts
import { Button } from '@terracore/ui/atoms/button'
import { Notice } from '@terracore/ui/molecules/notice'
import { cn } from '@terracore/ui/lib/cn'
```

```css
@import 'tailwindcss';
@import '@terracore/ui/legacy-theme.css';
@source '../../ui/src';
```

`web` still uses the hand-written `legacy-theme.css`. The foundations (`tokens.css`, the generated
`theme.css`) are consumed once the components move to them (`api/docs/roadmap.md § UI library`).

The consumer compiles the sources: there is no build output. Inside the package, files import each
other through the `#ui/*` subpath imports of `package.json` (ESLint rejects relative imports).

## Layout

| Path | What lives there |
|---|---|
| `src/atoms/` | Button, Input, Badge, Checkbox, Switch, Icon and the other single-purpose pieces |
| `src/molecules/` | Compositions of atoms: Notice, EmptyState, PageHeader, Segmented, SearchField... |
| `src/lib/` | `cn`, tone and size tables, `useEscapeToClose` |
| `src/tokens/tokens.tokens.json` | The design tokens, the single source (DTCG 2025.10): primitive and semantic tiers, light and dark |
| `src/styles/tokens.css`, `src/styles/theme.css`, `src/tokens/tokens.ts` | Generated from the source by `pnpm run tokens:build`; never edited by hand |
| `src/styles/legacy-theme.css` | The previous hand-written `@theme`, used by `web` until the components move to the tokens |
| `src/foundations/` | The Foundations pages of the Storybook (Colors, Typography, Spacing, Shape, Elevation, Motion, Iconography, Brand) |
| `colors_and_type.css`, `*-spec.md`, `tailwind.config.snippet.js` | Design system reference (tokens and component specs) |

Components tied to the product domain (animal, crop and production icons, modals wired to the
facility context, charts) stay in `web/src/components/`.

## Commands

From the repository root, after `pnpm install`:

| Task | Command |
|---|---|
| Storybook | `pnpm run ui:up`: Compose, `dev` stage of `ui/Dockerfile`, at http://ui.terracore.localhost:6019 with live reload (`pnpm run ui:logs`). `pnpm --filter @terracore/ui run dev` runs it on the workstation instead |
| Lint, format, types | `pnpm --filter @terracore/ui run lint`, `format:check`, `typecheck` |
| Tests | `pnpm --filter @terracore/ui run test` |
| Static Storybook | `pnpm --filter @terracore/ui run storybook:build` |
| Tokens | `pnpm --filter @terracore/ui run tokens:build` after editing `tokens.tokens.json`; `tokens:check` fails when a generated file is stale (the tests run it too) |
