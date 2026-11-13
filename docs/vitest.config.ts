/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

export default getViteConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      // The only unit-testable logic is the navigation helpers; the rest is
      // Astro markup covered by the e2e specs.
      include: ['src/utils/constants.ts'],
      thresholds: { statements: 80, lines: 80, functions: 80, branches: 60 },
    },
  },
});
