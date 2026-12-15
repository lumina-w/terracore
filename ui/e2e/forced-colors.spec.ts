import { expect, test } from '@playwright/test'
import { openStory, storyIds } from '#ui/e2e/stories'

// Section 4, rule 6: every component stays usable under `forced-colors: active`, where
// the system repaints every colour and drops every shadow. Each component story is
// captured at rest and with keyboard focus on its first control, so a baseline shows
// both its edges and its focus indicator. The system palette ignores the theme, so
// one pass is enough.
test.use({ forcedColors: 'active' })

const components = storyIds.filter((id) => !id.startsWith('foundations-'))

test.describe('forced colours', () => {
  for (const id of components) {
    test(id, async ({ page }) => {
      await openStory(page, id, 'light')
      const root = page.locator('#storybook-root')
      await expect(root).toHaveScreenshot(`forced-colors/${id}.png`)
      await page.keyboard.press('Tab')
      await expect(root).toHaveScreenshot(`forced-colors/${id}--focus.png`)
    })
  }
})
