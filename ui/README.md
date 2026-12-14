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
@import '@terracore/ui/theme.css';
@source '../../ui/src';
```

The consumer compiles the sources: there is no build output. Inside the package, files import each
other through the `#ui/*` subpath imports of `package.json` (ESLint rejects relative imports).

## Layout

| Path | What lives there |
|---|---|
| `src/atoms/` | Button, Input, Badge, Checkbox, Switch, Icon and the other single-purpose pieces |
| `src/molecules/` | Compositions of atoms: Notice, EmptyState, PageHeader, Segmented, SearchField... |
| `src/lib/` | `cn`, tone and size tables, `useEscapeToClose` |
| `src/styles/theme.css` | Design tokens as a Tailwind v4 `@theme` |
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
