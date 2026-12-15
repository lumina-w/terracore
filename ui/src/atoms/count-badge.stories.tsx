import type { Meta, StoryObj } from '@storybook/react-vite'
import { CountBadge } from '#ui/atoms/count-badge'

const meta = {
  title: 'Atoms/CountBadge',
  component: CountBadge,
  args: { count: 3 },
} satisfies Meta<typeof CountBadge>

export default meta
type Story = StoryObj<typeof meta>

export const Accent: Story = { args: { tone: 'accent' } }
export const Danger: Story = { args: { tone: 'danger', count: 2 } }
export const Capped: Story = { args: { count: 140 } }
export const Dot: Story = { args: { count: undefined } }
