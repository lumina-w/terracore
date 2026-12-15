import type { Meta, StoryObj } from '@storybook/react-vite'
import { Label } from '#ui/atoms/label'

const meta = {
  title: 'Atoms/Label',
  component: Label,
  args: { children: 'Nombre del lote' },
} satisfies Meta<typeof Label>

export default meta
type Story = StoryObj<typeof meta>

export const Medium: Story = { args: { size: 'md' } }
export const Small: Story = { args: { size: 'sm' } }
export const Required: Story = { args: { required: true } }
export const Optional: Story = { args: { children: 'Notas', optionalText: '(opcional)' } }
