import type { Meta, StoryObj } from '@storybook/react-vite'
import { Notice } from '#ui/molecules/notice'

const meta = {
  title: 'Molecules/Notice',
  component: Notice,
  tags: ['experimental'],
  args: { title: 'Stock bajo', children: 'Quedan 2 unidades de concentrado.' },
} satisfies Meta<typeof Notice>

export default meta
type Story = StoryObj<typeof meta>

export const Info: Story = { args: { tone: 'info' } }
export const Success: Story = { args: { tone: 'success' } }
export const Warning: Story = { args: { tone: 'warning' } }
export const Error: Story = { args: { tone: 'error' } }
export const Brand: Story = { args: { tone: 'brand' } }
