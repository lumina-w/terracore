import type { Meta, StoryObj } from '@storybook/react-vite'
import { StatusDot } from '#ui/atoms/status-dot'

const meta = {
  title: 'Atoms/StatusDot',
  component: StatusDot,
  args: { label: 'Pendiente de sincronizar' },
} satisfies Meta<typeof StatusDot>

export default meta
type Story = StoryObj<typeof meta>

export const Pending: Story = { args: { tone: 'pending' } }
export const Unsaved: Story = { args: { tone: 'accent', size: 'sm', label: 'Cambios sin guardar' } }
export const Success: Story = { args: { tone: 'success', label: 'Sincronizado' } }
export const Danger: Story = { args: { tone: 'danger', label: 'Rechazado' } }
export const Small: Story = { args: { size: 'sm' } }
export const Medium: Story = { args: { size: 'md' } }
