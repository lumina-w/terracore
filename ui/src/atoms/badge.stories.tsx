import type { Meta, StoryObj } from '@storybook/react-vite'
import { ShieldCheck } from 'lucide-react'
import { Badge } from '#ui/atoms/badge'

const meta = {
  title: 'Atoms/Badge',
  component: Badge,
  args: { children: 'Activo' },
  argTypes: { icon: { control: false } },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Success: Story = { args: { tone: 'success', children: 'Activo' } }
export const Warning: Story = { args: { tone: 'warning', children: 'Por vencer' } }
export const Danger: Story = { args: { tone: 'danger', children: 'Vencida' } }
export const Info: Story = { args: { tone: 'info', children: 'En revisión' } }
export const Pending: Story = { args: { tone: 'pending', children: 'Pendiente' } }
export const Neutral: Story = { args: { tone: 'neutral', children: 'Inactivo' } }
export const Brand: Story = { args: { tone: 'brand', children: 'Profesional' } }
export const WithoutDot: Story = {
  args: { tone: 'neutral', dot: false, children: 'Sin verificar' },
}
export const WithIcon: Story = {
  args: { tone: 'success', icon: ShieldCheck, children: 'Verificado' },
}
