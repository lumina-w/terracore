import type { Meta, StoryObj } from '@storybook/react-vite'
import { Divider } from '#ui/atoms/divider'

const meta = {
  title: 'Atoms/Divider',
  component: Divider,
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Divider>

export default meta
type Story = StoryObj<typeof meta>

export const Plain: Story = {}
export const Labelled: Story = { args: { label: 'o' } }
