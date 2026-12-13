import type { Preview } from '@storybook/react-vite'
import '#ui/styles/storybook.css'

const preview: Preview = {
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <div className="bg-background p-4 font-sans text-foreground">
        <Story />
      </div>
    ),
  ],
}

export default preview
