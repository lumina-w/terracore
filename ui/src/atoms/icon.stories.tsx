import type { Meta, StoryObj } from '@storybook/react-vite'
import { Sprout } from 'lucide-react'
import { Icon } from '#ui/atoms/icon'

const meta = {
  title: 'Atoms/Icon',
  component: Icon,
  args: { icon: Sprout },
  argTypes: { icon: { control: false } },
} satisfies Meta<typeof Icon>

export default meta
type Story = StoryObj<typeof meta>

export const ExtraSmall: Story = { args: { size: 'xs' } }
export const Small: Story = { args: { size: 'sm' } }
export const Medium: Story = { args: { size: 'md' } }
export const Large: Story = { args: { size: 'lg' } }
export const ExtraLarge: Story = { args: { size: 'xl' } }
export const Informative: Story = { args: { label: 'Cultivo', className: 'text-action' } }
