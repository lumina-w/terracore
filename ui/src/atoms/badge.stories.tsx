import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '#ui/atoms/badge'

const meta = {
  title: 'Atoms/Badge',
  component: Badge,
  tags: ['experimental'],
  args: { children: 'Activo' },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Neutral: Story = {}
export const WithoutDot: Story = { args: { dot: false } }
