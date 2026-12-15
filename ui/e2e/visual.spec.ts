import { expect, test } from '@playwright/test'
import { openStory, storyIds, themes } from '#ui/e2e/stories'

for (const theme of themes) {
  test.describe(`visual, ${theme}`, () => {
    for (const id of storyIds) {
      test(id, async ({ page }) => {
        await openStory(page, id, theme)
        await expect(page.locator('#storybook-root')).toHaveScreenshot(`${theme}/${id}.png`)
      })
    }
  })
}
