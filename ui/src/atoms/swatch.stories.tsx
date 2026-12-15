import type { Meta, StoryObj } from '@storybook/react-vite'
import { Swatch } from '#ui/atoms/swatch'

const meta = {
  title: 'Atoms/Swatch',
  component: Swatch,
  render: (args) => (
    <span className="inline-flex items-center gap-2 text-caption text-fg-muted">
      <Swatch {...args} />
      Ingresos
    </span>
  ),
} satisfies Meta<typeof Swatch>

export default meta
type Story = StoryObj<typeof meta>

export const Square: Story = { args: { shape: 'square', tone: 'action' } }
export const Dot: Story = { args: { shape: 'dot', tone: 'accent' } }
export const Danger: Story = { args: { tone: 'danger' } }
export const Neutral: Story = { args: { tone: 'neutral' } }
