import { withThemeByDataAttribute } from '@storybook/addon-themes'
import type { Preview } from '@storybook/react-vite'
import '#ui/styles/fonts.css'
import '#ui/styles/storybook.css'

const preview: Preview = {
  parameters: {
    layout: 'padded',
    a11y: { test: 'error' },
    options: {
      storySort: {
        order: [
          'Foundations',
          [
            'Colors',
            'Typography',
            'Spacing',
            'Shape',
            'Elevation',
            'Motion',
            'Iconography',
            'Brand',
          ],
          'Atoms',
          'Molecules',
        ],
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="bg-bg p-4 font-body text-fg">
        <Story />
      </div>
    ),
    withThemeByDataAttribute({
      themes: { light: 'light', dark: 'dark' },
      defaultTheme: 'light',
      attributeName: 'data-theme',
    }),
  ],
}

export default preview
