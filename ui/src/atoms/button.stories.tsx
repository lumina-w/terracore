import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '#ui/atoms/button'

const meta = {
  title: 'Atoms/Button',
  component: Button,
  tags: ['experimental'],
  args: { children: 'Guardar' },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}
export const Secondary: Story = { args: { variant: 'secondary' } }
export const Outline: Story = { args: { variant: 'outline' } }
export const Danger: Story = { args: { variant: 'danger', children: 'Eliminar' } }
export const Loading: Story = { args: { loading: true } }
export const Disabled: Story = { args: { disabled: true } }
