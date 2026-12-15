import type { Meta, StoryObj } from '@storybook/react-vite'
import { Beef, Hammer, Package, Sprout, Wheat } from 'lucide-react'
import { TypeIconChip } from '#ui/atoms/type-icon-chip'

const meta = {
  title: 'Atoms/TypeIconChip',
  component: TypeIconChip,
  args: { icon: Beef, label: 'Bovino', tone: 'accent' },
  argTypes: { icon: { control: false } },
} satisfies Meta<typeof TypeIconChip>

export default meta
type Story = StoryObj<typeof meta>

export const Animal: Story = { args: { icon: Beef, label: 'Bovino', tone: 'accent' } }
export const Crop: Story = { args: { icon: Sprout, label: 'Hortalizas', tone: 'success' } }
export const Supply: Story = { args: { icon: Package, label: 'Fertilizante', tone: 'info' } }
export const Production: Story = { args: { icon: Wheat, label: 'Cosecha', tone: 'warning' } }
export const Tool: Story = { args: { icon: Hammer, label: 'Herramienta manual', tone: 'idle' } }

export const Small: Story = { args: { size: 'sm' } }
export const Medium: Story = { args: { size: 'md' } }
export const Large: Story = { args: { size: 'lg' } }
export const ExtraLarge: Story = { args: { size: 'xl' } }
