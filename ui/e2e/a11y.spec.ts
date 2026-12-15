import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { openStory, storyIds, themes } from '#ui/e2e/stories'

for (const theme of themes) {
  test.describe(`WCAG 2.2 AA, ${theme}`, () => {
    for (const id of storyIds) {
      test(id, async ({ page }) => {
        await openStory(page, id, theme)
        const results = await new AxeBuilder({ page })
          .include('#storybook-root')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze()
        expect(results.violations).toEqual([])
      })
    }
  })
}
