import { defineConfig } from '@playwright/test'

// Runs against the built Storybook (`pnpm run storybook:build` first).
// `a11y` audits every story with axe (WCAG 2.2 AA) in light and dark;
// `visual` compares every story with its committed baseline in both modes;
// `forced-colors` compares every component story, at rest and focused, under
// `forced-colors: active`.
// Baselines are generated and checked only inside the `dev` image of
// ui/Dockerfile (React Design System Standard, section 8).
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  // More workers than this starve the single preview server and time out.
  workers: 4,
  timeout: 60_000,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}{ext}',
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: 'disabled' } },
  use: { baseURL: 'http://127.0.0.1:6019', browserName: 'chromium' },
  projects: [
    { name: 'a11y', testMatch: 'a11y.spec.ts' },
    { name: 'visual', testMatch: 'visual.spec.ts' },
    { name: 'forced-colors', testMatch: 'forced-colors.spec.ts' },
  ],
  webServer: {
    command: 'pnpm run storybook:serve',
    url: 'http://127.0.0.1:6019/index.json',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
})
