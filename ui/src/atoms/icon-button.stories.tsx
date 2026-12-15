import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Bell, MoreVertical, Pencil, Trash2, X } from 'lucide-react'
import { CountBadge } from '#ui/atoms/count-badge'
import { IconButton } from '#ui/atoms/icon-button'

const meta = {
  title: 'Atoms/IconButton',
  component: IconButton,
  args: { icon: Pencil, label: 'Editar', onClick: fn() },
  argTypes: { icon: { control: false } },
} satisfies Meta<typeof IconButton>

export default meta
type Story = StoryObj<typeof meta>

export const Ghost: Story = { args: { variant: 'ghost' } }
export const Subtle: Story = {
  args: { variant: 'subtle', icon: MoreVertical, label: 'Más acciones' },
}
export const Outline: Story = { args: { variant: 'outline' } }
export const Accent: Story = { args: { variant: 'accent', icon: X, label: 'Quitar filtro' } }
export const Danger: Story = { args: { variant: 'danger', icon: Trash2, label: 'Eliminar' } }
export const Inverse: Story = {
  args: { variant: 'inverse', icon: Bell, label: 'Notificaciones' },
  decorators: [
    (Story) => (
      <div className="inline-flex rounded-card bg-surface-inverse p-3">
        <Story />
      </div>
    ),
  ],
}

export const Small: Story = { args: { size: 'sm' } }
export const Medium: Story = { args: { size: 'md' } }
export const Large: Story = { args: { size: 'lg' } }

export const WithCount: Story = {
  args: {
    icon: Bell,
    label: 'Notificaciones, 3 sin leer',
    children: <CountBadge count={3} className="absolute -top-0.5 -right-0.5" />,
  },
}

export const Disabled: Story = { args: { disabled: true } }

export const Activates: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Editar' }))
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}
