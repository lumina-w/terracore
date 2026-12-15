import type { Meta, StoryObj } from '@storybook/react-vite'
import { Spinner } from '#ui/atoms/spinner'

const meta = {
  title: 'Atoms/Spinner',
  component: Spinner,
} satisfies Meta<typeof Spinner>

export default meta
type Story = StoryObj<typeof meta>

export const Small: Story = { args: { size: 'sm' } }
export const Medium: Story = { args: { size: 'md' } }
export const Large: Story = { args: { size: 'lg' } }
export const Announced: Story = { args: { label: 'Cargando animales', className: 'text-action' } }
