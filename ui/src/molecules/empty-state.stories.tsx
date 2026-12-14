import type { Meta, StoryObj } from '@storybook/react-vite'
import { EmptyState } from '#ui/molecules/empty-state'

const meta = {
  title: 'Molecules/EmptyState',
  component: EmptyState,
  tags: ['experimental'],
  args: {
    icon: 'sprout',
    title: 'Sin cultivos registrados',
    description: 'Registra el primer ciclo para verlo aquí.',
  },
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}
export const Filtered: Story = {
  args: { filtered: true, description: 'Ningún cultivo coincide con los filtros.' },
}
