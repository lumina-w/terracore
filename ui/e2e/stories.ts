import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Page } from '@playwright/test'

type IndexEntry = { id: string; type: 'story' | 'docs'; tags?: string[] }

/** Every story of the built Storybook, read from its index. */
export const storyIds = Object.values(
  (
    JSON.parse(
      readFileSync(join(import.meta.dirname, '..', 'storybook-static', 'index.json'), 'utf8'),
    ) as { entries: Record<string, IndexEntry> }
  ).entries,
)
  .filter((e) => e.type === 'story')
  .map((e) => e.id)

export const themes = ['light', 'dark'] as const

/**
 * Opens one story in one theme and waits until it has rendered. addon-a11y's
 * own run is switched off, so it cannot collide with the audit of the spec.
 */
export async function openStory(page: Page, id: string, theme: (typeof themes)[number]) {
  await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${theme};a11y.manual:!true`)
  await page.locator('#storybook-root > *').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
  // The theme is applied after the first paint, so colour transitions are still running:
  // axe would measure a colour halfway between the two themes. Loops never finish, so
  // only transitions are awaited.
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a instanceof CSSTransition)
        .map((a) => a.finished.catch(() => undefined)),
    ),
  )
}
